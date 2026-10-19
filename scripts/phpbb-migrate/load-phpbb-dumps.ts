import { readFileSync } from "node:fs";
import { parseMysqlInsertRows } from "./parse-mysql-insert";
import type { PhpbbAttachment, PhpbbPost } from "./types";

const POST_COLUMNS = [
  "post_id",
  "topic_id",
  "forum_id",
  "poster_id",
  "icon_id",
  "poster_ip",
  "post_time",
  "post_reported",
  "enable_bbcode",
  "enable_smilies",
  "enable_magic_url",
  "enable_sig",
  "post_username",
  "post_subject",
  "post_text",
] as const;

export function loadPhpbbPosts(sqlPath: string): PhpbbPost[] {
  const sql = readFileSync(sqlPath, "utf8");
  const rows = parseMysqlInsertRows(sql, "phpbbgb_posts");
  return rows.map((row) => ({
    post_id: Number(row[0]),
    topic_id: Number(row[1]),
    forum_id: Number(row[2]),
    poster_id: Number(row[3]),
    post_time: Number(row[6]),
    post_subject: row[13] ?? "",
    post_text: row[14] ?? "",
    post_attachment: Number(row[16] ?? 0),
  }));
}

export function loadPhpbbAttachments(sqlPath: string): PhpbbAttachment[] {
  const sql = readFileSync(sqlPath, "utf8");
  const rows = parseMysqlInsertRows(sql, "phpbbgb_attachments");
  return rows.map((row) => ({
    attach_id: Number(row[0]),
    post_msg_id: Number(row[1]),
    topic_id: Number(row[2]),
    physical_filename: row[6] ?? "",
    real_filename: row[7] ?? "",
    extension: row[10] ?? "",
    mimetype: row[11] ?? "",
    filesize: Number(row[12] ?? 0),
  }));
}

export { POST_COLUMNS };
