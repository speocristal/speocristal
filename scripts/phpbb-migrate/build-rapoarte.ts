import { existsSync } from "node:fs";
import { join } from "node:path";
import type { MigrationRaportPreview, PhpbbAttachment, PhpbbPost } from "./types";
import {
  extractDriveUrls,
  extractStructuredFields,
  guessIntocmit,
  parseDateFromSubject,
  phpbbXmlToHtml,
  phpbbXmlToPlain,
  subjectToNume,
  unixToIsoDate,
} from "./phpbb-text";

const IMAGE_MIME = /^image\//i;
const DEFAULT_FORUM_IDS = [29, 30, 31, 26, 28];

export type BuildOptions = {
  forumIds?: number[];
  filesDir?: string | null;
  excludeSubjectPatterns?: RegExp[];
};

function normalizeDriveUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) {
    return null;
  }
  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase();
    if (host !== "drive.google.com" && host !== "docs.google.com") {
      return null;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function truncate(value: string, max: number) {
  if (value.length <= max) {
    return value;
  }
  return `${value.slice(0, max - 1)}…`;
}

function isReplySubject(subject: string) {
  return /^Re:\s*/i.test(subject.trim());
}

function attachmentFileExists(filesDir: string | null | undefined, physical: string) {
  if (!filesDir || !physical) {
    return false;
  }
  return existsSync(join(filesDir, physical));
}

function collectTopicAttachments(
  topicId: number,
  postIds: Set<number>,
  attachmentsByPost: Map<number, PhpbbAttachment[]>,
): PhpbbAttachment[] {
  const list: PhpbbAttachment[] = [];
  for (const postId of postIds) {
    const att = attachmentsByPost.get(postId) ?? [];
    list.push(...att.filter((a) => a.topic_id === topicId || a.topic_id === 0));
  }
  return list.sort((a, b) => a.attach_id - b.attach_id);
}

export function buildMigrationRapoarte(
  posts: PhpbbPost[],
  attachments: PhpbbAttachment[],
  options: BuildOptions = {},
): MigrationRaportPreview[] {
  const forumIds = new Set(options.forumIds ?? DEFAULT_FORUM_IDS);
  const excludePatterns = options.excludeSubjectPatterns ?? [/^Test upload/i];

  const attachmentsByPost = new Map<number, PhpbbAttachment[]>();
  for (const att of attachments) {
    if (!IMAGE_MIME.test(att.mimetype) && !/^(jpe?g|png|gif|webp|avif)$/i.test(att.extension)) {
      continue;
    }
    const list = attachmentsByPost.get(att.post_msg_id) ?? [];
    list.push(att);
    attachmentsByPost.set(att.post_msg_id, list);
  }

  const postsByTopic = new Map<number, PhpbbPost[]>();
  for (const post of posts) {
    if (!forumIds.has(post.forum_id)) {
      continue;
    }
    const list = postsByTopic.get(post.topic_id) ?? [];
    list.push(post);
    postsByTopic.set(post.topic_id, list);
  }

  const previews: MigrationRaportPreview[] = [];

  for (const [topicId, topicPosts] of postsByTopic) {
    topicPosts.sort((a, b) => a.post_id - b.post_id);
    const root = topicPosts[0];
    if (!root || isReplySubject(root.post_subject)) {
      continue;
    }
    if (excludePatterns.some((re) => re.test(root.post_subject))) {
      continue;
    }

    const warnings: string[] = [];
    const plainRoot = phpbbXmlToPlain(root.post_text);
    const fields = extractStructuredFields(plainRoot);

    const subjectDates = parseDateFromSubject(root.post_subject);
    let dataInceput = subjectDates?.dataInceput ?? "";
    let dataSfarsit = subjectDates?.dataSfarsit ?? null;
    if (!dataInceput) {
      dataInceput = unixToIsoDate(String(root.post_time));
      if (!dataInceput) {
        warnings.push("Lipsă dată în subiect; folosit post_time.");
        dataInceput = "1970-01-01";
      } else {
        warnings.push("Dată estimată din post_time (subiect fără dată clară).");
      }
    }

    let locul = fields.locul;
    if (!locul) {
      const afterDash = root.post_subject.split(/[-–—]/).slice(1).join("-").trim();
      locul = afterDash || root.post_subject;
    }

    let scopul = fields.scopul;
    if (!scopul && fields.descriere) {
      scopul = truncate(fields.descriere, 500);
    }

    let activitatiHtml = phpbbXmlToHtml(root.post_text);

    const replies = topicPosts.slice(1);
    if (replies.length > 0) {
      const blocks = replies.map((reply) => {
        const subj = subjectToNume(reply.post_subject);
        const html = phpbbXmlToHtml(reply.post_text);
        return `<hr /><p><strong>Completare forum${subj ? `: ${escapeHtml(subj)}` : ""}</strong></p>${html}`;
      });
      activitatiHtml = `${activitatiHtml}${blocks.join("")}`;
    }

    const driveCandidates = extractDriveUrls(root.post_text);
    for (const reply of replies) {
      driveCandidates.push(...extractDriveUrls(reply.post_text));
    }
    const drive_url = normalizeDriveUrl(driveCandidates[0] ?? "") ?? null;

    const postIds = new Set(topicPosts.map((p) => p.post_id));
    const topicAttachments = collectTopicAttachments(topicId, postIds, attachmentsByPost).slice(
      0,
      15,
    );

    const galerie_pending = topicAttachments.map((att) => ({
      attach_id: att.attach_id,
      real_filename: att.real_filename,
      physical_filename: att.physical_filename,
      mimetype: att.mimetype,
      file_found: attachmentFileExists(options.filesDir, att.physical_filename),
    }));

    if (topicAttachments.length > 15) {
      warnings.push(`Mai mult de 15 imagini; păstrate primele 15.`);
    }
    if (galerie_pending.some((g) => !g.file_found)) {
      warnings.push("Unele imagini lipsesc din filesDir (upload amânat).");
    }

    previews.push({
      source: {
        phpbb_post_id: root.post_id,
        phpbb_topic_id: topicId,
        forum_id: root.forum_id,
      },
      nume: subjectToNume(root.post_subject) || `Raport topic ${topicId}`,
      intocmit: guessIntocmit(plainRoot, root.post_subject),
      data_inceput: dataInceput,
      data_sfarsit: dataSfarsit,
      locul: truncate(locul, 500),
      participanti: truncate(fields.participanti, 4000),
      scopul: truncate(scopul, 2000),
      loc_cazare: fields.locCazare ? truncate(fields.locCazare, 500) : null,
      activitati_derulate: activitatiHtml,
      activitati_viitoare: fields.activitatiViitoare
        ? truncate(fields.activitatiViitoare, 4000)
        : null,
      echipament_utilizat: fields.echipamentUtilizat
        ? truncate(fields.echipamentUtilizat, 2000)
        : null,
      echipament_viitor: fields.echipamentViitor ? truncate(fields.echipamentViitor, 2000) : null,
      drive_url,
      galerie_pending,
      reply_count: replies.length,
      warnings,
    });
  }

  previews.sort((a, b) => {
    const d = a.data_inceput.localeCompare(b.data_inceput);
    if (d !== 0) {
      return d;
    }
    return a.source.phpbb_post_id - b.source.phpbb_post_id;
  });

  return previews;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
