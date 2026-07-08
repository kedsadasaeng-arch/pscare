import type { PostStatus, PublishType, TokenStatus, UserRole } from "@/types";

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type FacebookConnection = {
  id: string;
  user_id: string;
  facebook_user_id: string;
  facebook_user_name: string | null;
  access_token: string;
  token_expires_at: string | null;
  token_status: TokenStatus;
  connected_at: string;
  updated_at: string;
};

export type FacebookPage = {
  id: string;
  connection_id: string;
  user_id: string;
  facebook_page_id: string;
  page_name: string;
  category: string | null;
  picture_url: string | null;
  fan_count: number | null;
  access_token: string;
  token_status: TokenStatus;
  is_active: boolean;
  is_new: boolean;
  notes: string | null;
  default_group_id: string | null;
  connected_at: string;
  updated_at: string;
};

export type PageGroup = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  color: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type PageGroupItem = {
  id: string;
  group_id: string;
  page_id: string;
  user_id: string;
  created_at: string;
};

export type PostDestinationType = "group" | "manual";

export type Post = {
  id: string;
  user_id: string;
  title: string;
  caption: string;
  destination_type: PostDestinationType;
  group_id: string | null;
  publish_type: PublishType;
  publish_at: string | null;
  status: PostStatus;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
};

export type PostTarget = {
  id: string;
  post_id: string;
  page_id: string;
  user_id: string;
  status: PostStatus;
  facebook_post_id: string | null;
  error_message: string | null;
  published_at: string | null;
  attempt_count?: number;
  last_attempt_at?: string | null;
  next_attempt_at?: string | null;
  locked_at?: string | null;
  created_at: string;
  updated_at: string;
};

export type PostImage = {
  id: string;
  post_id: string;
  user_id: string;
  url: string;
  sort_order: number;
  created_at: string;
};

export type PostVideo = {
  id: string;
  post_id: string;
  user_id: string;
  url: string;
  created_at: string;
};

export type MediaFileType = "image" | "video";

export type MediaLibraryItem = {
  id: string;
  user_id: string;
  name: string;
  folder: string;
  file_type: MediaFileType;
  mime_type: string;
  file_size: number;
  storage_bucket: string;
  storage_path: string;
  public_url: string;
  width: number | null;
  height: number | null;
  duration_seconds: number | null;
  created_at: string;
  updated_at: string;
};

export type TemplateCategory = "general" | "nursing" | "elderly" | "health" | "promotion";

export type ContentTemplate = {
  id: string;
  user_id: string;
  name: string;
  category: TemplateCategory;
  title: string;
  caption: string;
  image_urls: string[];
  video_url: string | null;
  is_active: boolean;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role?: UserRole;
          avatar_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          email?: string;
          full_name?: string | null;
          role?: UserRole;
          avatar_url?: string | null;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      facebook_connections: {
        Row: FacebookConnection;
        Insert: {
          id?: string;
          user_id: string;
          facebook_user_id: string;
          facebook_user_name?: string | null;
          access_token: string;
          token_expires_at?: string | null;
          token_status?: TokenStatus;
          connected_at?: string;
          updated_at?: string;
        };
        Update: {
          facebook_user_id?: string;
          facebook_user_name?: string | null;
          access_token?: string;
          token_expires_at?: string | null;
          token_status?: TokenStatus;
          connected_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      facebook_pages: {
        Row: FacebookPage;
        Insert: {
          id?: string;
          connection_id: string;
          user_id: string;
          facebook_page_id: string;
          page_name: string;
          category?: string | null;
          picture_url?: string | null;
          fan_count?: number | null;
          access_token: string;
          token_status?: TokenStatus;
          is_active?: boolean;
          is_new?: boolean;
          notes?: string | null;
          default_group_id?: string | null;
          connected_at?: string;
          updated_at?: string;
        };
        Update: {
          page_name?: string;
          category?: string | null;
          picture_url?: string | null;
          fan_count?: number | null;
          access_token?: string;
          token_status?: TokenStatus;
          is_active?: boolean;
          is_new?: boolean;
          notes?: string | null;
          default_group_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      page_groups: {
        Row: PageGroup;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          color?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          color?: string;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      page_group_items: {
        Row: PageGroupItem;
        Insert: {
          id?: string;
          group_id: string;
          page_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          group_id?: string;
          page_id?: string;
        };
        Relationships: [];
      };
      posts: {
        Row: Post;
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          caption?: string;
          destination_type?: PostDestinationType;
          group_id?: string | null;
          publish_type?: PublishType;
          publish_at?: string | null;
          status?: PostStatus;
          created_by: string;
          updated_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          caption?: string;
          destination_type?: PostDestinationType;
          group_id?: string | null;
          publish_type?: PublishType;
          publish_at?: string | null;
          status?: PostStatus;
          updated_by?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      post_targets: {
        Row: PostTarget;
        Insert: {
          id?: string;
          post_id: string;
          page_id: string;
          user_id: string;
          status?: PostStatus;
          facebook_post_id?: string | null;
          error_message?: string | null;
          published_at?: string | null;
          attempt_count?: number;
          last_attempt_at?: string | null;
          next_attempt_at?: string | null;
          locked_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: PostStatus;
          facebook_post_id?: string | null;
          error_message?: string | null;
          published_at?: string | null;
          attempt_count?: number;
          last_attempt_at?: string | null;
          next_attempt_at?: string | null;
          locked_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      post_images: {
        Row: PostImage;
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          url: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          url?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      post_videos: {
        Row: PostVideo;
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          url: string;
          created_at?: string;
        };
        Update: {
          url?: string;
        };
        Relationships: [];
      };
      media_library: {
        Row: MediaLibraryItem;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          folder?: string;
          file_type: MediaFileType;
          mime_type: string;
          file_size?: number;
          storage_bucket: string;
          storage_path: string;
          public_url: string;
          width?: number | null;
          height?: number | null;
          duration_seconds?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          folder?: string;
          width?: number | null;
          height?: number | null;
          duration_seconds?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      content_templates: {
        Row: ContentTemplate;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          category?: TemplateCategory;
          title: string;
          caption?: string;
          image_urls?: string[];
          video_url?: string | null;
          is_active?: boolean;
          created_by: string;
          updated_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          category?: TemplateCategory;
          title?: string;
          caption?: string;
          image_urls?: string[];
          video_url?: string | null;
          is_active?: boolean;
          updated_by?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      claim_due_scheduled_posts: {
        Args: { batch_size?: number };
        Returns: Array<{ post_id: string; user_id: string }>;
      };
      claim_next_queue_targets: {
        Args: { batch_size?: number };
        Returns: Array<{
          target_id: string;
          post_id: string;
          user_id: string;
          page_id: string;
          attempt_count: number;
        }>;
      };
      get_media_stats: {
        Args: { p_user_id: string };
        Returns: Array<{ total: number; total_size: number }>;
      };
      get_post_status_counts: {
        Args: { p_user_id: string };
        Returns: Array<{ status: PostStatus; count: number }>;
      };
    };
    Enums: {
      user_role: UserRole;
      token_status: TokenStatus;
      post_status: PostStatus;
      publish_type: PublishType;
      post_destination_type: PostDestinationType;
      media_file_type: MediaFileType;
      template_category: TemplateCategory;
    };
    CompositeTypes: Record<string, never>;
  };
};
