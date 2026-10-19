export type PhpbbPost = {
  post_id: number;
  topic_id: number;
  forum_id: number;
  poster_id: number;
  post_time: number;
  post_subject: string;
  post_text: string;
  post_attachment: number;
};

export type PhpbbAttachment = {
  attach_id: number;
  post_msg_id: number;
  topic_id: number;
  physical_filename: string;
  real_filename: string;
  extension: string;
  mimetype: string;
  filesize: number;
};

export type MigrationRaportPreview = {
  source: { phpbb_post_id: number; phpbb_topic_id: number; forum_id: number };
  nume: string;
  intocmit: string;
  data_inceput: string;
  data_sfarsit: string | null;
  locul: string;
  participanti: string;
  scopul: string;
  loc_cazare: string | null;
  activitati_derulate: string;
  activitati_viitoare: string | null;
  echipament_utilizat: string | null;
  echipament_viitor: string | null;
  drive_url: string | null;
  galerie_pending: {
    attach_id: number;
    real_filename: string;
    physical_filename: string;
    mimetype: string;
    file_found: boolean;
  }[];
  reply_count: number;
  warnings: string[];
};
