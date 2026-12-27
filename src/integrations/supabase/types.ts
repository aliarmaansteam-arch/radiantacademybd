export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          id: string
          invited_by: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          id?: string
          invited_by?: string | null
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          invited_by?: string | null
        }
        Relationships: []
      }
      admin_messages: {
        Row: {
          author_name: string
          author_name_bn: string | null
          content: string | null
          content_bn: string | null
          created_at: string
          id: string
          image_url: string | null
          is_published: boolean
          pronouns: string | null
          role: string
          role_bn: string | null
          sort_order: number
          title: string
          title_bn: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name: string
          author_name_bn?: string | null
          content?: string | null
          content_bn?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          pronouns?: string | null
          role?: string
          role_bn?: string | null
          sort_order?: number
          title: string
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          author_name?: string
          author_name_bn?: string | null
          content?: string | null
          content_bn?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          pronouns?: string | null
          role?: string
          role_bn?: string | null
          sort_order?: number
          title?: string
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      attendance: {
        Row: {
          batch_id: string | null
          created_at: string
          date: string
          id: string
          remarks: string | null
          status: Database["public"]["Enums"]["attendance_status"]
          student_id: string
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          created_at?: string
          date?: string
          id?: string
          remarks?: string | null
          status?: Database["public"]["Enums"]["attendance_status"]
          student_id: string
        }
        Update: {
          batch_id?: string | null
          created_at?: string
          date?: string
          id?: string
          remarks?: string | null
          status?: Database["public"]["Enums"]["attendance_status"]
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          record_id: string | null
          table_name: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          record_id?: string | null
          table_name?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          record_id?: string | null
          table_name?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      auth_page_audit_log: {
        Row: {
          action: string
          created_at: string
          diff_summary: string | null
          id: string
          user_id: string | null
          version: number | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          diff_summary?: string | null
          id?: string
          user_id?: string | null
          version?: number | null
        }
        Update: {
          action?: string
          created_at?: string
          diff_summary?: string | null
          id?: string
          user_id?: string | null
          version?: number | null
        }
        Relationships: []
      }
      auth_page_settings: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          fonts: NonNullable<Json>
          id: string
          published_at: string | null
          published_by: string | null
          status: string
          updated_at: string
          updated_by: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          fonts?: NonNullable<Json>
          id?: string
          published_at?: string | null
          published_by?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          fonts?: NonNullable<Json>
          id?: string
          published_at?: string | null
          published_by?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Relationships: []
      }
      batches: {
        Row: {
          capacity: number | null
          course_id: string
          created_at: string
          end_date: string | null
          id: string
          name: string
          start_date: string | null
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          course_id: string
          created_at?: string
          end_date?: string | null
          id?: string
          name: string
          start_date?: string | null
        }
        Update: {
          capacity?: number | null
          course_id?: string
          created_at?: string
          end_date?: string | null
          id?: string
          name?: string
          start_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batches_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          name_bn: string | null
          parent_id: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          name_bn?: string | null
          parent_id?: string | null
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          name_bn?: string | null
          parent_id?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "course_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      course_images: {
        Row: {
          course_id: string
          created_at: string
          id: string
          image_url: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          image_url: string
          sort_order?: number
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          image_url?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_images_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_instructors: {
        Row: {
          course_id: string
          created_at: string
          id: string
          instructor_name: string | null
          teacher_id: string | null
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          instructor_name?: string | null
          teacher_id?: string | null
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          instructor_name?: string | null
          teacher_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_instructors_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_course_instructors_teacher"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_course_instructors_teacher"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          category_id: string | null
          created_at: string
          description: string | null
          description_bn: string | null
          duration: string | null
          duration_bn: string | null
          fee: number
          id: string
          image_url: string | null
          instructor: string | null
          instructor_bn: string | null
          is_published: boolean
          title: string
          title_bn: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          description_bn?: string | null
          duration?: string | null
          duration_bn?: string | null
          fee?: number
          id?: string
          image_url?: string | null
          instructor?: string | null
          instructor_bn?: string | null
          is_published?: boolean
          title: string
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          description_bn?: string | null
          duration?: string | null
          duration_bn?: string | null
          fee?: number
          id?: string
          image_url?: string | null
          instructor?: string | null
          instructor_bn?: string | null
          is_published?: boolean
          title?: string
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "course_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiries: {
        Row: {
          course_interest: string | null
          created_at: string
          email: string | null
          id: string
          message: string | null
          name: string
          notes: string | null
          phone: string | null
          status: Database["public"]["Enums"]["enquiry_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_interest?: string | null
          created_at?: string
          email?: string | null
          id?: string
          message?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          status?: Database["public"]["Enums"]["enquiry_status"]
          updated_at?: string
        }
        Update: {
          course_interest?: string | null
          created_at?: string
          email?: string | null
          id?: string
          message?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          status?: Database["public"]["Enums"]["enquiry_status"]
          updated_at?: string
        }
        Relationships: []
      }
      enrollments: {
        Row: {
          batch_id: string | null
          course_id: string
          enrolled_at: string
          id: string
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          course_id: string
          enrolled_at?: string
          id?: string
          status?: string
          student_id: string
        }
        Update: {
          batch_id?: string | null
          course_id?: string
          enrolled_at?: string
          id?: string
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_results: {
        Row: {
          created_at: string
          date: string
          exam_type: Database["public"]["Enums"]["exam_type"]
          grade: string | null
          id: string
          marks: number
          student_id: string
          subject: string
          total_marks: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date?: string
          exam_type?: Database["public"]["Enums"]["exam_type"]
          grade?: string | null
          id?: string
          marks?: number
          student_id: string
          subject: string
          total_marks?: number
        }
        Update: {
          created_at?: string
          date?: string
          exam_type?: Database["public"]["Enums"]["exam_type"]
          grade?: string | null
          id?: string
          marks?: number
          student_id?: string
          subject?: string
          total_marks?: number
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          category: string | null
          created_at: string
          date: string
          description: string | null
          id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category?: string | null
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          title: string
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          title?: string
        }
        Relationships: []
      }
      faq_items: {
        Row: {
          answer: string | null
          answer_bn: string | null
          category: string | null
          category_bn: string | null
          created_at: string
          id: string
          is_published: boolean
          question: string
          question_bn: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answer_bn?: string | null
          category?: string | null
          category_bn?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          question: string
          question_bn?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string | null
          answer_bn?: string | null
          category?: string | null
          category_bn?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          question?: string
          question_bn?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      feedback: {
        Row: {
          content: string | null
          created_at: string
          id: string
          rating: number | null
          type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          rating?: number | null
          type?: string | null
          user_id?: string | null
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          rating?: number | null
          type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      floating_images: {
        Row: {
          alt_text: string | null
          created_at: string
          id: string
          image_url: string
          is_visible: boolean
          position_class: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          id?: string
          image_url: string
          is_visible?: boolean
          position_class?: string | null
          sort_order?: number
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          id?: string
          image_url?: string
          is_visible?: boolean
          position_class?: string | null
          sort_order?: number
        }
        Relationships: []
      }
      footer_links: {
        Row: {
          created_at: string
          id: string
          label: string
          label_bn: string | null
          section_id: string
          sort_order: number
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          label_bn?: string | null
          section_id: string
          sort_order?: number
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          label_bn?: string | null
          section_id?: string
          sort_order?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "footer_links_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "footer_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      footer_sections: {
        Row: {
          created_at: string
          description: string | null
          description_bn: string | null
          id: string
          sort_order: number
          title: string
          title_bn: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          description_bn?: string | null
          id?: string
          sort_order?: number
          title: string
          title_bn?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          description_bn?: string | null
          id?: string
          sort_order?: number
          title?: string
          title_bn?: string | null
        }
        Relationships: []
      }
      inventory: {
        Row: {
          category: string | null
          created_at: string
          id: string
          item_name: string
          location: string | null
          notes: string | null
          quantity: number
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          item_name: string
          location?: string | null
          notes?: string | null
          quantity?: number
          unit?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          item_name?: string
          location?: string | null
          notes?: string | null
          quantity?: number
          unit?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      landing_sections: {
        Row: {
          button_path: string | null
          button_text: string | null
          button_text_bn: string | null
          content: string | null
          content_bn: string | null
          created_at: string
          id: string
          image_url: string | null
          is_featured: boolean
          sort_order: number
          title: string
          title_bn: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          button_path?: string | null
          button_text?: string | null
          button_text_bn?: string | null
          content?: string | null
          content_bn?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_featured?: boolean
          sort_order?: number
          title: string
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          button_path?: string | null
          button_text?: string | null
          button_text_bn?: string | null
          content?: string | null
          content_bn?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_featured?: boolean
          sort_order?: number
          title?: string
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          recipient_id: string | null
          sender_id: string | null
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          recipient_id?: string | null
          sender_id?: string | null
          subject?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          recipient_id?: string | null
          sender_id?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      nav_links: {
        Row: {
          created_at: string
          id: string
          is_visible: boolean
          label: string
          label_bn: string | null
          parent_id: string | null
          path: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_visible?: boolean
          label: string
          label_bn?: string | null
          parent_id?: string | null
          path: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_visible?: boolean
          label?: string
          label_bn?: string | null
          parent_id?: string | null
          path?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "nav_links_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "nav_links"
            referencedColumns: ["id"]
          },
        ]
      }
      notices: {
        Row: {
          attachment_url: string | null
          content: string | null
          content_bn: string | null
          created_at: string
          date: string
          id: string
          is_active: boolean
          title: string
          title_bn: string | null
        }
        ComputedFields: never
        Insert: {
          attachment_url?: string | null
          content?: string | null
          content_bn?: string | null
          created_at?: string
          date?: string
          id?: string
          is_active?: boolean
          title: string
          title_bn?: string | null
        }
        Update: {
          attachment_url?: string | null
          content?: string | null
          content_bn?: string | null
          created_at?: string
          date?: string
          id?: string
          is_active?: boolean
          title?: string
          title_bn?: string | null
        }
        Relationships: []
      }
      parent_contacts: {
        Row: {
          created_at: string
          email: string | null
          id: string
          parent_name: string
          phone: string | null
          relationship: string | null
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          parent_name: string
          phone?: string | null
          relationship?: string | null
          student_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          parent_name?: string
          phone?: string | null
          relationship?: string | null
          student_id?: string
        }
        Relationships: []
      }
      payment_history: {
        Row: {
          amount_paid: number
          fee_id: string
          id: string
          paid_at: string
          payment_method: string | null
          receipt_url: string | null
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number
          fee_id: string
          id?: string
          paid_at?: string
          payment_method?: string | null
          receipt_url?: string | null
        }
        Update: {
          amount_paid?: number
          fee_id?: string
          id?: string
          paid_at?: string
          payment_method?: string | null
          receipt_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_history_fee_id_fkey"
            columns: ["fee_id"]
            isOneToOne: false
            referencedRelation: "tuition_fees"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          phone: string | null
          student_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id: string
          phone?: string | null
          student_id?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          student_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          bangla_enabled: boolean
          bn_body_weight: string | null
          bn_heading_weight: string | null
          contact_address: string | null
          contact_address_bn: string | null
          contact_email: string | null
          contact_heading: string | null
          contact_heading_bn: string | null
          contact_map_embed: string | null
          contact_phone: string | null
          contact_subtitle: string | null
          contact_subtitle_bn: string | null
          courses_heading: string | null
          courses_heading_bn: string | null
          courses_subtitle: string | null
          courses_subtitle_bn: string | null
          created_at: string
          font_size_bn: string | null
          font_size_en: string | null
          h1_size: string | null
          h2_size: string | null
          h3_size: string | null
          id: string
          logo_url: string | null
          site_name: string
          site_name_bn: string | null
          site_name_size: string | null
          subtitle_size: string | null
          team_heading: string | null
          team_heading_bn: string | null
          updated_at: string
          welcome_subtitle: string | null
          welcome_subtitle_bn: string | null
          welcome_title: string | null
          welcome_title_bn: string | null
        }
        ComputedFields: never
        Insert: {
          bangla_enabled?: boolean
          bn_body_weight?: string | null
          bn_heading_weight?: string | null
          contact_address?: string | null
          contact_address_bn?: string | null
          contact_email?: string | null
          contact_heading?: string | null
          contact_heading_bn?: string | null
          contact_map_embed?: string | null
          contact_phone?: string | null
          contact_subtitle?: string | null
          contact_subtitle_bn?: string | null
          courses_heading?: string | null
          courses_heading_bn?: string | null
          courses_subtitle?: string | null
          courses_subtitle_bn?: string | null
          created_at?: string
          font_size_bn?: string | null
          font_size_en?: string | null
          h1_size?: string | null
          h2_size?: string | null
          h3_size?: string | null
          id?: string
          logo_url?: string | null
          site_name?: string
          site_name_bn?: string | null
          site_name_size?: string | null
          subtitle_size?: string | null
          team_heading?: string | null
          team_heading_bn?: string | null
          updated_at?: string
          welcome_subtitle?: string | null
          welcome_subtitle_bn?: string | null
          welcome_title?: string | null
          welcome_title_bn?: string | null
        }
        Update: {
          bangla_enabled?: boolean
          bn_body_weight?: string | null
          bn_heading_weight?: string | null
          contact_address?: string | null
          contact_address_bn?: string | null
          contact_email?: string | null
          contact_heading?: string | null
          contact_heading_bn?: string | null
          contact_map_embed?: string | null
          contact_phone?: string | null
          contact_subtitle?: string | null
          contact_subtitle_bn?: string | null
          courses_heading?: string | null
          courses_heading_bn?: string | null
          courses_subtitle?: string | null
          courses_subtitle_bn?: string | null
          created_at?: string
          font_size_bn?: string | null
          font_size_en?: string | null
          h1_size?: string | null
          h2_size?: string | null
          h3_size?: string | null
          id?: string
          logo_url?: string | null
          site_name?: string
          site_name_bn?: string | null
          site_name_size?: string | null
          subtitle_size?: string | null
          team_heading?: string | null
          team_heading_bn?: string | null
          updated_at?: string
          welcome_subtitle?: string | null
          welcome_subtitle_bn?: string | null
          welcome_title?: string | null
          welcome_title_bn?: string | null
        }
        Relationships: []
      }
      social_links: {
        Row: {
          created_at: string
          id: string
          is_visible: boolean
          platform: Database["public"]["Enums"]["social_platform"]
          sort_order: number
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_visible?: boolean
          platform: Database["public"]["Enums"]["social_platform"]
          sort_order?: number
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          is_visible?: boolean
          platform?: Database["public"]["Enums"]["social_platform"]
          sort_order?: number
          url?: string
        }
        Relationships: []
      }
      static_pages: {
        Row: {
          content: string | null
          content_bn: string | null
          created_at: string
          id: string
          is_published: boolean
          slug: string
          title: string
          title_bn: string | null
          title_size: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          content_bn?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          slug: string
          title: string
          title_bn?: string | null
          title_size?: string | null
          updated_at?: string
        }
        Update: {
          content?: string | null
          content_bn?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          slug?: string
          title?: string
          title_bn?: string | null
          title_size?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      study_materials: {
        Row: {
          course_id: string | null
          course_name: string | null
          id: string
          title: string
          type: Database["public"]["Enums"]["material_type"]
          uploaded_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          course_name?: string | null
          id?: string
          title: string
          type?: Database["public"]["Enums"]["material_type"]
          uploaded_at?: string
          url?: string | null
        }
        Update: {
          course_id?: string | null
          course_name?: string | null
          id?: string
          title?: string
          type?: Database["public"]["Enums"]["material_type"]
          uploaded_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "study_materials_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      teachers: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          subject: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          is_active?: boolean
          phone?: string | null
          subject?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          subject?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      timetable_entries: {
        Row: {
          batch_id: string
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          room: string | null
          start_time: string
          subject: string
          teacher_id: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          room?: string | null
          start_time: string
          subject: string
          teacher_id?: string | null
        }
        Update: {
          batch_id?: string
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          room?: string | null
          start_time?: string
          subject?: string
          teacher_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "timetable_entries_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_entries_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_entries_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      tuition_fees: {
        Row: {
          amount: number
          created_at: string
          description: string
          due_date: string
          id: string
          paid_date: string | null
          status: Database["public"]["Enums"]["fee_status"]
          student_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          description: string
          due_date: string
          id?: string
          paid_date?: string | null
          status?: Database["public"]["Enums"]["fee_status"]
          student_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string
          due_date?: string
          id?: string
          paid_date?: string | null
          status?: Database["public"]["Enums"]["fee_status"]
          student_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      teachers_public: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          full_name: string | null
          id: string | null
          is_active: boolean | null
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          is_active?: boolean | null
          subject?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          is_active?: boolean | null
          subject?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_email_by_student_id: {
        Args: { p_student_id: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "student" | "teacher" | "staff"
      attendance_status: "present" | "absent" | "late" | "excused"
      enquiry_status: "new" | "contacted" | "enrolled" | "lost"
      exam_type: "weekly" | "midterm" | "half_yearly" | "yearly" | "quiz"
      fee_status: "due" | "paid" | "overdue" | "partial"
      material_type: "pdf" | "video" | "link" | "document" | "image"
      social_platform:
        | "facebook"
        | "instagram"
        | "linkedin"
        | "youtube"
        | "twitter"
        | "tiktok"
        | "whatsapp"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "student", "teacher", "staff"],
      attendance_status: ["present", "absent", "late", "excused"],
      enquiry_status: ["new", "contacted", "enrolled", "lost"],
      exam_type: ["weekly", "midterm", "half_yearly", "yearly", "quiz"],
      fee_status: ["due", "paid", "overdue", "partial"],
      material_type: ["pdf", "video", "link", "document", "image"],
      social_platform: [
        "facebook",
        "instagram",
        "linkedin",
        "youtube",
        "twitter",
        "tiktok",
        "whatsapp",
      ],
    },
  },
} as const
