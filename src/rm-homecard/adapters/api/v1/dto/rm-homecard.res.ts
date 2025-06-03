interface RmHomecardRes {
  rm_id: string;
  rm_name: string;
  cta_url: string | null;
  background_image_file: string | null;
  homecard_image_file: string | null;
  user_ids?: number[];
}

interface RmHomecardUserRes {
  user_id: number;
  rms: RmHomecardRes[];
}

export { RmHomecardRes, RmHomecardUserRes };
