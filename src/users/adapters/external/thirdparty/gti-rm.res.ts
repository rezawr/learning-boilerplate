interface GtiRmUploadImageRes {
  results: {
    uploadBackgroundImageSuccessfully?: string;
    uploadHomecardImageSuccessfully?: string;
  };
}

interface CacheGtiRmRes {
  page: {
    id: number;
    markdown_slug: string;
    markdown_content: string;
    extra_widgets_json: any[];
    cta_button_text: string;
    cta_button_url: string;
    background_image_url: string;
    deleted_at: null;
    created_at: string;
    updated_at: string;
  };
  addedToCache: boolean;
}

export type { GtiRmUploadImageRes, CacheGtiRmRes };
