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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      account: {
        Row: {
          archived: boolean
          color: string | null
          created_at: string
          credit_limit: number | null
          currency: string
          household_id: string
          id: string
          institution: string | null
          is_suspense: boolean
          kind: string
          last4: string | null
          name: string
          opening_balance: number
          opening_on: string | null
          sort: number
          updated_at: string
        }
        Insert: {
          archived?: boolean
          color?: string | null
          created_at?: string
          credit_limit?: number | null
          currency?: string
          household_id: string
          id?: string
          institution?: string | null
          is_suspense?: boolean
          kind: string
          last4?: string | null
          name: string
          opening_balance?: number
          opening_on?: string | null
          sort?: number
          updated_at?: string
        }
        Update: {
          archived?: boolean
          color?: string | null
          created_at?: string
          credit_limit?: number | null
          currency?: string
          household_id?: string
          id?: string
          institution?: string | null
          is_suspense?: boolean
          kind?: string
          last4?: string | null
          name?: string
          opening_balance?: number
          opening_on?: string | null
          sort?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      activity: {
        Row: {
          actor: string | null
          at: string
          entity_id: string
          entity_type: string
          household_id: string
          id: number
          payload: Json
          summary: string | null
          verb: string
        }
        Insert: {
          actor?: string | null
          at?: string
          entity_id: string
          entity_type: string
          household_id: string
          id?: never
          payload?: Json
          summary?: string | null
          verb: string
        }
        Update: {
          actor?: string | null
          at?: string
          entity_id?: string
          entity_type?: string
          household_id?: string
          id?: never
          payload?: Json
          summary?: string | null
          verb?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage: {
        Row: {
          at: string
          cost_usd: number
          error: string | null
          household_id: string
          id: string
          input_tokens: number
          model: string
          nonce_hash: string | null
          ok: boolean
          output_tokens: number
          provider: string
          request_id: string | null
          run_id: string | null
          task: string
          user_id: string | null
        }
        Insert: {
          at?: string
          cost_usd?: number
          error?: string | null
          household_id: string
          id?: string
          input_tokens?: number
          model: string
          nonce_hash?: string | null
          ok: boolean
          output_tokens?: number
          provider: string
          request_id?: string | null
          run_id?: string | null
          task: string
          user_id?: string | null
        }
        Update: {
          at?: string
          cost_usd?: number
          error?: string | null
          household_id?: string
          id?: string
          input_tokens?: number
          model?: string
          nonce_hash?: string | null
          ok?: boolean
          output_tokens?: number
          provider?: string
          request_id?: string | null
          run_id?: string | null
          task?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_usage_household_id_run_id_fkey"
            columns: ["household_id", "run_id"]
            isOneToOne: false
            referencedRelation: "match_run"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      app_meta: {
        Row: {
          key: string
          value: string
        }
        Insert: {
          key: string
          value: string
        }
        Update: {
          key?: string
          value?: string
        }
        Relationships: []
      }
      asset: {
        Row: {
          archived: boolean
          asset_no: number
          category_id: string | null
          code: string
          condition: string | null
          created_at: string
          created_by: string | null
          custom: Json
          description: string | null
          gone_note: string | null
          gone_on: string | null
          household_id: string
          id: string
          insurance_notes: string | null
          insured: boolean
          lent_on: string | null
          lent_to: string | null
          lifetime_warranty: boolean
          location_id: string | null
          manufacturer: string | null
          model_no: string | null
          moved_at: string | null
          name: string
          parent_id: string | null
          purchase_price: number | null
          purchased_on: string | null
          quantity: number
          sale_transaction_id: string | null
          salvage_value: number | null
          serial_no: string | null
          sold_on: string | null
          sold_price: number | null
          sold_to: string | null
          status: string
          transaction_line_id: string | null
          updated_at: string
          useful_life_months: number | null
          valuable: boolean
          vendor: string | null
          warranty_notes: string | null
          warranty_until: string | null
        }
        Insert: {
          archived?: boolean
          asset_no: number
          category_id?: string | null
          code: string
          condition?: string | null
          created_at?: string
          created_by?: string | null
          custom?: Json
          description?: string | null
          gone_note?: string | null
          gone_on?: string | null
          household_id: string
          id?: string
          insurance_notes?: string | null
          insured?: boolean
          lent_on?: string | null
          lent_to?: string | null
          lifetime_warranty?: boolean
          location_id?: string | null
          manufacturer?: string | null
          model_no?: string | null
          moved_at?: string | null
          name: string
          parent_id?: string | null
          purchase_price?: number | null
          purchased_on?: string | null
          quantity?: number
          sale_transaction_id?: string | null
          salvage_value?: number | null
          serial_no?: string | null
          sold_on?: string | null
          sold_price?: number | null
          sold_to?: string | null
          status?: string
          transaction_line_id?: string | null
          updated_at?: string
          useful_life_months?: number | null
          valuable?: boolean
          vendor?: string | null
          warranty_notes?: string | null
          warranty_until?: string | null
        }
        Update: {
          archived?: boolean
          asset_no?: number
          category_id?: string | null
          code?: string
          condition?: string | null
          created_at?: string
          created_by?: string | null
          custom?: Json
          description?: string | null
          gone_note?: string | null
          gone_on?: string | null
          household_id?: string
          id?: string
          insurance_notes?: string | null
          insured?: boolean
          lent_on?: string | null
          lent_to?: string | null
          lifetime_warranty?: boolean
          location_id?: string | null
          manufacturer?: string | null
          model_no?: string | null
          moved_at?: string | null
          name?: string
          parent_id?: string | null
          purchase_price?: number | null
          purchased_on?: string | null
          quantity?: number
          sale_transaction_id?: string | null
          salvage_value?: number | null
          serial_no?: string | null
          sold_on?: string | null
          sold_price?: number | null
          sold_to?: string | null
          status?: string
          transaction_line_id?: string | null
          updated_at?: string
          useful_life_months?: number | null
          valuable?: boolean
          vendor?: string | null
          warranty_notes?: string | null
          warranty_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
          {
            foreignKeyName: "asset_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_household_id_sale_transaction_id_fkey"
            columns: ["household_id", "sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transaction"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "transaction_line"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "v_asset_pending_line"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "asset_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "v_line_route"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "asset_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "v_spend_line"
            referencedColumns: ["household_id", "line_id"]
          },
        ]
      }
      asset_barcode: {
        Row: {
          asset_id: string
          barcode: string
          created_at: string
          household_id: string
          id: string
        }
        Insert: {
          asset_id: string
          barcode: string
          created_at?: string
          household_id: string
          id?: string
        }
        Update: {
          asset_id?: string
          barcode?: string
          created_at?: string
          household_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_barcode_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_barcode_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_barcode_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_place_private: {
        Row: {
          asset_id: string
          household_id: string
          location_id: string | null
          updated_at: string
        }
        Insert: {
          asset_id: string
          household_id: string
          location_id?: string | null
          updated_at?: string
        }
        Update: {
          asset_id?: string
          household_id?: string
          location_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_place_private_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: true
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_place_private_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: true
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_place_private_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_place_private_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_place_private_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
        ]
      }
      asset_tag: {
        Row: {
          asset_id: string
          household_id: string
          tag_id: string
        }
        Insert: {
          asset_id: string
          household_id: string
          tag_id: string
        }
        Update: {
          asset_id?: string
          household_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_tag_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_tag_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_tag_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_tag_household_id_tag_id_fkey"
            columns: ["household_id", "tag_id"]
            isOneToOne: false
            referencedRelation: "tag"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      attachment: {
        Row: {
          bytes: number | null
          created_at: string
          created_by: string | null
          drive_file_id: string | null
          entity_id: string
          entity_type: string
          height: number | null
          household_id: string
          id: string
          is_primary: boolean
          kind: string
          mime: string | null
          ocr_json: Json | null
          provider: string
          storage_path: string
          thumb_path: string | null
          title: string | null
          width: number | null
        }
        Insert: {
          bytes?: number | null
          created_at?: string
          created_by?: string | null
          drive_file_id?: string | null
          entity_id: string
          entity_type: string
          height?: number | null
          household_id: string
          id?: string
          is_primary?: boolean
          kind?: string
          mime?: string | null
          ocr_json?: Json | null
          provider?: string
          storage_path: string
          thumb_path?: string | null
          title?: string | null
          width?: number | null
        }
        Update: {
          bytes?: number | null
          created_at?: string
          created_by?: string | null
          drive_file_id?: string | null
          entity_id?: string
          entity_type?: string
          height?: number | null
          household_id?: string
          id?: string
          is_primary?: boolean
          kind?: string
          mime?: string | null
          ocr_json?: Json | null
          provider?: string
          storage_path?: string
          thumb_path?: string | null
          title?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "attachment_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      attention_dismissal: {
        Row: {
          created_at: string
          created_by: string | null
          hidden_until: string | null
          household_id: string
          id: string
          item_key: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          hidden_until?: string | null
          household_id: string
          id?: string
          item_key: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          hidden_until?: string | null
          household_id?: string
          id?: string
          item_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "attention_dismissal_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      backup_file: {
        Row: {
          backed_up_at: string
          bytes: number | null
          drive_file_id: string
          drive_name: string
          household_id: string
          path: string
        }
        Insert: {
          backed_up_at?: string
          bytes?: number | null
          drive_file_id: string
          drive_name: string
          household_id: string
          path: string
        }
        Update: {
          backed_up_at?: string
          bytes?: number | null
          drive_file_id?: string
          drive_name?: string
          household_id?: string
          path?: string
        }
        Relationships: [
          {
            foreignKeyName: "backup_file_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      backup_run: {
        Row: {
          bytes: number | null
          drive_name: string | null
          error: string | null
          files_new: number
          files_pending: number
          finished_at: string | null
          household_id: string
          id: string
          kept: number | null
          removed: number | null
          requested_by: string | null
          rows: number | null
          schema_version: number | null
          started_at: string
          status: string
          tables: number | null
          trigger: string
        }
        Insert: {
          bytes?: number | null
          drive_name?: string | null
          error?: string | null
          files_new?: number
          files_pending?: number
          finished_at?: string | null
          household_id: string
          id?: string
          kept?: number | null
          removed?: number | null
          requested_by?: string | null
          rows?: number | null
          schema_version?: number | null
          started_at?: string
          status?: string
          tables?: number | null
          trigger: string
        }
        Update: {
          bytes?: number | null
          drive_name?: string | null
          error?: string | null
          files_new?: number
          files_pending?: number
          finished_at?: string | null
          household_id?: string
          id?: string
          kept?: number | null
          removed?: number | null
          requested_by?: string | null
          rows?: number | null
          schema_version?: number | null
          started_at?: string
          status?: string
          tables?: number | null
          trigger?: string
        }
        Relationships: [
          {
            foreignKeyName: "backup_run_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      backup_setting: {
        Row: {
          created_at: string
          enabled: boolean
          household_id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          enabled?: boolean
          household_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          enabled?: boolean
          household_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "backup_setting_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: true
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      bin_scan: {
        Row: {
          at: string
          bill_line_id: string | null
          code: string | null
          code_kind: string | null
          correlation_id: string | null
          count: number
          device_id: string | null
          epoch: number
          error_code: string | null
          household_id: string
          id: string
          kind: string
          left_qty: number | null
          list_item_id: string | null
          lot_id: string | null
          mode: string | null
          product_id: string | null
          qty: number | null
          received_at: string
          resolved_at: string | null
          resolved_by: string | null
          result: Json
          seq: number
          status: string
          target_id: string | null
          time_estimated: boolean
          undone_at: string | null
          undone_by: string | null
        }
        Insert: {
          at: string
          bill_line_id?: string | null
          code?: string | null
          code_kind?: string | null
          correlation_id?: string | null
          count?: number
          device_id?: string | null
          epoch: number
          error_code?: string | null
          household_id: string
          id?: string
          kind?: string
          left_qty?: number | null
          list_item_id?: string | null
          lot_id?: string | null
          mode?: string | null
          product_id?: string | null
          qty?: number | null
          received_at?: string
          resolved_at?: string | null
          resolved_by?: string | null
          result: Json
          seq: number
          status: string
          target_id?: string | null
          time_estimated?: boolean
          undone_at?: string | null
          undone_by?: string | null
        }
        Update: {
          at?: string
          bill_line_id?: string | null
          code?: string | null
          code_kind?: string | null
          correlation_id?: string | null
          count?: number
          device_id?: string | null
          epoch?: number
          error_code?: string | null
          household_id?: string
          id?: string
          kind?: string
          left_qty?: number | null
          list_item_id?: string | null
          lot_id?: string | null
          mode?: string | null
          product_id?: string | null
          qty?: number | null
          received_at?: string
          resolved_at?: string | null
          resolved_by?: string | null
          result?: Json
          seq?: number
          status?: string
          target_id?: string | null
          time_estimated?: boolean
          undone_at?: string | null
          undone_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bin_scan_household_id_bill_line_id_fkey"
            columns: ["household_id", "bill_line_id"]
            isOneToOne: false
            referencedRelation: "transaction_line"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "bin_scan_household_id_bill_line_id_fkey"
            columns: ["household_id", "bill_line_id"]
            isOneToOne: false
            referencedRelation: "v_asset_pending_line"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "bin_scan_household_id_bill_line_id_fkey"
            columns: ["household_id", "bill_line_id"]
            isOneToOne: false
            referencedRelation: "v_line_route"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "bin_scan_household_id_bill_line_id_fkey"
            columns: ["household_id", "bill_line_id"]
            isOneToOne: false
            referencedRelation: "v_spend_line"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "bin_scan_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "bin_scan_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bin_scan_household_id_lot_id_fkey"
            columns: ["household_id", "lot_id"]
            isOneToOne: false
            referencedRelation: "stock_lot"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "bin_scan_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "bin_scan_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "bin_scan_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
        ]
      }
      budget: {
        Row: {
          amount: number
          category_id: string
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          month: string
          updated_at: string
        }
        Insert: {
          amount: number
          category_id: string
          created_at?: string
          created_by?: string | null
          household_id: string
          id?: string
          month: string
          updated_at?: string
        }
        Update: {
          amount?: number
          category_id?: string
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          month?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "budget_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      category: {
        Row: {
          archived: boolean
          color: string | null
          created_at: string
          default_destiny: string
          household_id: string
          icon: string | null
          id: string
          key: string | null
          kind: string
          name: string
          parent_id: string | null
          sort: number
          updated_at: string
        }
        Insert: {
          archived?: boolean
          color?: string | null
          created_at?: string
          default_destiny?: string
          household_id: string
          icon?: string | null
          id?: string
          key?: string | null
          kind?: string
          name: string
          parent_id?: string | null
          sort?: number
          updated_at?: string
        }
        Update: {
          archived?: boolean
          color?: string | null
          created_at?: string
          default_destiny?: string
          household_id?: string
          icon?: string | null
          id?: string
          key?: string | null
          kind?: string
          name?: string
          parent_id?: string | null
          sort?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "category_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      category_field: {
        Row: {
          category_id: string
          created_at: string
          household_id: string
          id: string
          key: string
          label: string
          options: string[] | null
          sort: number
          type: string
        }
        Insert: {
          category_id: string
          created_at?: string
          household_id: string
          id?: string
          key: string
          label: string
          options?: string[] | null
          sort?: number
          type: string
        }
        Update: {
          category_id?: string
          created_at?: string
          household_id?: string
          id?: string
          key?: string
          label?: string
          options?: string[] | null
          sort?: number
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_field_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "category_field_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      device: {
        Row: {
          calibrated_at: string | null
          created_at: string
          created_by: string | null
          epoch: number | null
          fw_version: string | null
          household_id: string
          id: string
          kind: string
          last_seen_at: string | null
          live_at: string | null
          live_gross_g: number | null
          live_state: string | null
          live_uid: string | null
          name: string
          paused_at: string | null
          paused_reason: string | null
          reading_count: number
          revoked_at: string | null
          seq_floor: number
          settings: Json
          settings_version: number
          status: Json | null
          token_hint: string
          watch_until: string | null
        }
        Insert: {
          calibrated_at?: string | null
          created_at?: string
          created_by?: string | null
          epoch?: number | null
          fw_version?: string | null
          household_id: string
          id?: string
          kind?: string
          last_seen_at?: string | null
          live_at?: string | null
          live_gross_g?: number | null
          live_state?: string | null
          live_uid?: string | null
          name: string
          paused_at?: string | null
          paused_reason?: string | null
          reading_count?: number
          revoked_at?: string | null
          seq_floor?: number
          settings?: Json
          settings_version?: number
          status?: Json | null
          token_hint: string
          watch_until?: string | null
        }
        Update: {
          calibrated_at?: string | null
          created_at?: string
          created_by?: string | null
          epoch?: number | null
          fw_version?: string | null
          household_id?: string
          id?: string
          kind?: string
          last_seen_at?: string | null
          live_at?: string | null
          live_gross_g?: number | null
          live_state?: string | null
          live_uid?: string | null
          name?: string
          paused_at?: string | null
          paused_reason?: string | null
          reading_count?: number
          revoked_at?: string | null
          seq_floor?: number
          settings?: Json
          settings_version?: number
          status?: Json | null
          token_hint?: string
          watch_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "device_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      device_command: {
        Row: {
          args: Json
          command: string
          created_at: string
          created_by: string | null
          device_id: string
          done_at: string | null
          household_id: string
          id: string
          result: Json | null
          sent_at: string | null
          status: string
        }
        Insert: {
          args?: Json
          command: string
          created_at?: string
          created_by?: string | null
          device_id: string
          done_at?: string | null
          household_id: string
          id?: string
          result?: Json | null
          sent_at?: string | null
          status?: string
        }
        Update: {
          args?: Json
          command?: string
          created_at?: string
          created_by?: string | null
          device_id?: string
          done_at?: string | null
          household_id?: string
          id?: string
          result?: Json | null
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_command_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "device_command_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      device_firmware: {
        Row: {
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          kind: string
          notes: string | null
          path: string
          project: string
          sha256: string
          size: number
          version: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          household_id: string
          id?: string
          kind?: string
          notes?: string | null
          path: string
          project: string
          sha256: string
          size: number
          version: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          kind?: string
          notes?: string | null
          path?: string
          project?: string
          sha256?: string
          size?: number
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_firmware_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      device_log: {
        Row: {
          at: string
          boot: number | null
          device_id: string
          household_id: string
          id: number
          line: string
        }
        Insert: {
          at?: string
          boot?: number | null
          device_id: string
          household_id: string
          id?: never
          line: string
        }
        Update: {
          at?: string
          boot?: number | null
          device_id?: string
          household_id?: string
          id?: never
          line?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_log_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "device_log_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      device_pair_attempt: {
        Row: {
          at: string
          household_id: string
          id: number
        }
        Insert: {
          at?: string
          household_id: string
          id?: never
        }
        Update: {
          at?: string
          household_id?: string
          id?: never
        }
        Relationships: [
          {
            foreignKeyName: "device_pair_attempt_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      device_pairing: {
        Row: {
          agent: string | null
          code: string
          created_at: string
          expires_at: string
          hint: string
          id: string
          kind: string
          source: string | null
          token_hash: string
        }
        Insert: {
          agent?: string | null
          code: string
          created_at?: string
          expires_at?: string
          hint: string
          id?: string
          kind?: string
          source?: string | null
          token_hash: string
        }
        Update: {
          agent?: string | null
          code?: string
          created_at?: string
          expires_at?: string
          hint?: string
          id?: string
          kind?: string
          source?: string | null
          token_hash?: string
        }
        Relationships: []
      }
      device_token: {
        Row: {
          device_id: string
          household_id: string
          token_hash: string
        }
        Insert: {
          device_id: string
          household_id: string
          token_hash: string
        }
        Update: {
          device_id?: string
          household_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_token_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: true
            referencedRelation: "device"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_token_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      drive_source: {
        Row: {
          folder_id: string
          household_id: string
          last_error: string | null
          last_sync_at: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          folder_id: string
          household_id: string
          last_error?: string | null
          last_sync_at?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          folder_id?: string
          household_id?: string
          last_error?: string | null
          last_sync_at?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "drive_source_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: true
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      export_run: {
        Row: {
          bytes: number | null
          counts: Json
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          with_files: boolean
        }
        Insert: {
          bytes?: number | null
          counts?: Json
          created_at?: string
          created_by?: string | null
          household_id: string
          id?: string
          with_files?: boolean
        }
        Update: {
          bytes?: number | null
          counts?: Json
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          with_files?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "export_run_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      floor_plan: {
        Row: {
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          name: string
          sort: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          household_id: string
          id?: string
          name: string
          sort?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          name?: string
          sort?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "floor_plan_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      home_alert_pref: {
        Row: {
          doors: string
          household_id: string
          night_from: string
          night_to: string
          presence: string
          updated_at: string
          user_id: string
        }
        Insert: {
          doors?: string
          household_id: string
          night_from?: string
          night_to?: string
          presence?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          doors?: string
          household_id?: string
          night_from?: string
          night_to?: string
          presence?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "home_alert_pref_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "home_alert_pref_household_id_user_id_fkey"
            columns: ["household_id", "user_id"]
            isOneToOne: true
            referencedRelation: "household_member"
            referencedColumns: ["household_id", "user_id"]
          },
        ]
      }
      home_alert_sent: {
        Row: {
          body: string
          created_at: string
          devices: number
          entity: string | null
          event_id: number | null
          household_id: string
          id: number
          title: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          devices?: number
          entity?: string | null
          event_id?: number | null
          household_id: string
          id?: never
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          devices?: number
          entity?: string | null
          event_id?: number | null
          household_id?: string
          id?: never
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "home_alert_sent_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "home_event"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "home_alert_sent_household_id_entity_fkey"
            columns: ["household_id", "entity"]
            isOneToOne: false
            referencedRelation: "home_entity"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "home_alert_sent_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      home_command: {
        Row: {
          action: string
          args: Json
          created_at: string
          created_by: string | null
          device_id: string
          done_at: string | null
          entity: string
          entity_id: string
          error: string | null
          household_id: string
          id: string
          sent_at: string | null
          status: string
        }
        Insert: {
          action: string
          args?: Json
          created_at?: string
          created_by?: string | null
          device_id: string
          done_at?: string | null
          entity: string
          entity_id: string
          error?: string | null
          household_id: string
          id?: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          action?: string
          args?: Json
          created_at?: string
          created_by?: string | null
          device_id?: string
          done_at?: string | null
          entity?: string
          entity_id?: string
          error?: string | null
          household_id?: string
          id?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "home_command_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "home_command_household_id_entity_fkey"
            columns: ["household_id", "entity"]
            isOneToOne: false
            referencedRelation: "home_entity"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "home_command_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      home_entity: {
        Row: {
          alert: boolean
          area: string | null
          attrs: Json
          changed_at: string | null
          controllable: boolean
          device_class: string | null
          device_id: string
          domain: string
          entity_id: string
          ha_name: string
          household_id: string
          id: string
          kind: string
          label: string | null
          logged: boolean
          platform: string | null
          shown: boolean
          state: string | null
          unit: string | null
          updated_at: string
        }
        Insert: {
          alert?: boolean
          area?: string | null
          attrs?: Json
          changed_at?: string | null
          controllable?: boolean
          device_class?: string | null
          device_id: string
          domain: string
          entity_id: string
          ha_name: string
          household_id: string
          id?: string
          kind: string
          label?: string | null
          logged?: boolean
          platform?: string | null
          shown?: boolean
          state?: string | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          alert?: boolean
          area?: string | null
          attrs?: Json
          changed_at?: string | null
          controllable?: boolean
          device_class?: string | null
          device_id?: string
          domain?: string
          entity_id?: string
          ha_name?: string
          household_id?: string
          id?: string
          kind?: string
          label?: string | null
          logged?: boolean
          platform?: string | null
          shown?: boolean
          state?: string | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "home_entity_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "home_entity_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      home_event: {
        Row: {
          area: string | null
          at: string
          device_id: string
          entity: string | null
          entity_id: string
          household_id: string
          id: number
          kind: string
          name: string
          received_at: string
          state: string
          unit: string | null
          value: number | null
        }
        Insert: {
          area?: string | null
          at: string
          device_id: string
          entity?: string | null
          entity_id: string
          household_id: string
          id?: never
          kind: string
          name: string
          received_at?: string
          state: string
          unit?: string | null
          value?: number | null
        }
        Update: {
          area?: string | null
          at?: string
          device_id?: string
          entity?: string | null
          entity_id?: string
          household_id?: string
          id?: never
          kind?: string
          name?: string
          received_at?: string
          state?: string
          unit?: string | null
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "home_event_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "home_event_household_id_entity_fkey"
            columns: ["household_id", "entity"]
            isOneToOne: false
            referencedRelation: "home_entity"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "home_event_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      home_token: {
        Row: {
          device_id: string
          household_id: string
          token_hash: string
        }
        Insert: {
          device_id: string
          household_id: string
          token_hash: string
        }
        Update: {
          device_id?: string
          household_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "home_token_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: true
            referencedRelation: "device"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "home_token_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      household: {
        Row: {
          created_at: string
          currency: string
          id: string
          locale: string
          name: string
          settings: Json
          timezone: string
        }
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          locale?: string
          name: string
          settings?: Json
          timezone?: string
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          locale?: string
          name?: string
          settings?: Json
          timezone?: string
        }
        Relationships: []
      }
      household_invite: {
        Row: {
          accepted_at: string | null
          created_at: string
          display_name: string | null
          email: string
          household_id: string
          role: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          display_name?: string | null
          email: string
          household_id: string
          role: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          display_name?: string | null
          email?: string
          household_id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "household_invite_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      household_member: {
        Row: {
          created_at: string
          display_name: string | null
          household_id: string
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          household_id: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          household_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "household_member_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      instalment_plan: {
        Row: {
          account_id: string
          annual_rate: number | null
          archived: boolean
          created_at: string
          created_by: string | null
          first_on: string
          household_id: string
          id: string
          kind: string
          monthly: number
          name: string
          notes: string | null
          principal: number | null
          source_sms_id: string | null
          total_count: number
          updated_at: string
        }
        Insert: {
          account_id: string
          annual_rate?: number | null
          archived?: boolean
          created_at?: string
          created_by?: string | null
          first_on: string
          household_id: string
          id?: string
          kind: string
          monthly: number
          name: string
          notes?: string | null
          principal?: number | null
          source_sms_id?: string | null
          total_count: number
          updated_at?: string
        }
        Update: {
          account_id?: string
          annual_rate?: number | null
          archived?: boolean
          created_at?: string
          created_by?: string | null
          first_on?: string
          household_id?: string
          id?: string
          kind?: string
          monthly?: number
          name?: string
          notes?: string | null
          principal?: number | null
          source_sms_id?: string | null
          total_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "instalment_plan_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "account"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "instalment_plan_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balance"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "instalment_plan_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_month_end"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "instalment_plan_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_sms_balance_check"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "instalment_plan_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "instalment_plan_household_id_source_sms_id_fkey"
            columns: ["household_id", "source_sms_id"]
            isOneToOne: false
            referencedRelation: "sms_message"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      label_profile: {
        Row: {
          cols: number
          created_at: string
          gutter_x: number
          gutter_y: number
          household_id: string
          id: string
          margin_bottom: number
          margin_left: number
          margin_right: number
          margin_top: number
          name: string
          offset_x: number
          offset_y: number
          orientation: string
          qr_mm: number
          rows: number
          template: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          cols?: number
          created_at?: string
          gutter_x?: number
          gutter_y?: number
          household_id: string
          id?: string
          margin_bottom?: number
          margin_left?: number
          margin_right?: number
          margin_top?: number
          name: string
          offset_x?: number
          offset_y?: number
          orientation?: string
          qr_mm?: number
          rows?: number
          template?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          cols?: number
          created_at?: string
          gutter_x?: number
          gutter_y?: number
          household_id?: string
          id?: string
          margin_bottom?: number
          margin_left?: number
          margin_right?: number
          margin_top?: number
          name?: string
          offset_x?: number
          offset_y?: number
          orientation?: string
          qr_mm?: number
          rows?: number
          template?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "label_profile_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      label_sheet: {
        Row: {
          created_at: string
          created_by: string | null
          format: string
          household_id: string
          id: string
          last_printed_at: string | null
          print_count: number
          sheet_no: number
          slots: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          format: string
          household_id: string
          id?: string
          last_printed_at?: string | null
          print_count?: number
          sheet_no: number
          slots: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          format?: string
          household_id?: string
          id?: string
          last_printed_at?: string | null
          print_count?: number
          sheet_no?: number
          slots?: number
        }
        Relationships: [
          {
            foreignKeyName: "label_sheet_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      label_tag: {
        Row: {
          asset_id: string | null
          assigned_at: string | null
          assigned_by: string | null
          code: string
          created_at: string
          household_id: string
          id: string
          location_id: string | null
          product_id: string | null
          retired_at: string | null
          sheet_id: string
          slot: number
        }
        Insert: {
          asset_id?: string | null
          assigned_at?: string | null
          assigned_by?: string | null
          code: string
          created_at?: string
          household_id: string
          id?: string
          location_id?: string | null
          product_id?: string | null
          retired_at?: string | null
          sheet_id: string
          slot: number
        }
        Update: {
          asset_id?: string | null
          assigned_at?: string | null
          assigned_by?: string | null
          code?: string
          created_at?: string
          household_id?: string
          id?: string
          location_id?: string | null
          product_id?: string | null
          retired_at?: string | null
          sheet_id?: string
          slot?: number
        }
        Relationships: [
          {
            foreignKeyName: "label_tag_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "label_tag_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "label_tag_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "label_tag_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "label_tag_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
          {
            foreignKeyName: "label_tag_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "label_tag_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "label_tag_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "label_tag_household_id_sheet_id_fkey"
            columns: ["household_id", "sheet_id"]
            isOneToOne: false
            referencedRelation: "label_sheet"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "label_tag_household_id_sheet_id_fkey"
            columns: ["household_id", "sheet_id"]
            isOneToOne: false
            referencedRelation: "v_label_sheet"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      line_memory: {
        Row: {
          category_id: string
          created_at: string
          hits: number
          household_id: string
          id: string
          last_used_at: string
          name_norm: string
        }
        Insert: {
          category_id: string
          created_at?: string
          hits?: number
          household_id: string
          id?: string
          last_used_at?: string
          name_norm: string
        }
        Update: {
          category_id?: string
          created_at?: string
          hits?: number
          household_id?: string
          id?: string
          last_used_at?: string
          name_norm?: string
        }
        Relationships: [
          {
            foreignKeyName: "line_memory_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "line_memory_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      location: {
        Row: {
          climate: string | null
          code: string
          created_at: string
          created_by: string | null
          floor_plan_id: string | null
          holds_product_id: string | null
          household_id: string
          id: string
          in_valuable: boolean
          kind: string | null
          map_x: number | null
          map_y: number | null
          moved_at: string | null
          name: string
          notes: string | null
          parent_id: string | null
          path: string
          scale_setup_until: string | null
          sort: number
          tare_g: number | null
          tare_set_at: string | null
          type_id: string | null
          updated_at: string
          valuable: boolean
        }
        Insert: {
          climate?: string | null
          code: string
          created_at?: string
          created_by?: string | null
          floor_plan_id?: string | null
          holds_product_id?: string | null
          household_id: string
          id?: string
          in_valuable?: boolean
          kind?: string | null
          map_x?: number | null
          map_y?: number | null
          moved_at?: string | null
          name: string
          notes?: string | null
          parent_id?: string | null
          path: string
          scale_setup_until?: string | null
          sort?: number
          tare_g?: number | null
          tare_set_at?: string | null
          type_id?: string | null
          updated_at?: string
          valuable?: boolean
        }
        Update: {
          climate?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          floor_plan_id?: string | null
          holds_product_id?: string | null
          household_id?: string
          id?: string
          in_valuable?: boolean
          kind?: string | null
          map_x?: number | null
          map_y?: number | null
          moved_at?: string | null
          name?: string
          notes?: string | null
          parent_id?: string | null
          path?: string
          scale_setup_until?: string | null
          sort?: number
          tare_g?: number | null
          tare_set_at?: string | null
          type_id?: string | null
          updated_at?: string
          valuable?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "location_floor_plan_fk"
            columns: ["household_id", "floor_plan_id"]
            isOneToOne: false
            referencedRelation: "floor_plan"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "location_holds_product_fk"
            columns: ["household_id", "holds_product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "location_holds_product_fk"
            columns: ["household_id", "holds_product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "location_holds_product_fk"
            columns: ["household_id", "holds_product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "location_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "location_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "location_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
          {
            foreignKeyName: "location_type_fk"
            columns: ["household_id", "type_id"]
            isOneToOne: false
            referencedRelation: "place_type"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      maintenance_log: {
        Row: {
          asset_id: string
          cost: number | null
          created_at: string
          created_by: string | null
          created_expense: boolean
          done_on: string
          household_id: string
          id: string
          notes: string | null
          plan_id: string | null
          title: string
          transaction_id: string | null
          updated_at: string
          usage_reading: number | null
          vendor: string | null
        }
        Insert: {
          asset_id: string
          cost?: number | null
          created_at?: string
          created_by?: string | null
          created_expense?: boolean
          done_on?: string
          household_id: string
          id?: string
          notes?: string | null
          plan_id?: string | null
          title: string
          transaction_id?: string | null
          updated_at?: string
          usage_reading?: number | null
          vendor?: string | null
        }
        Update: {
          asset_id?: string
          cost?: number | null
          created_at?: string
          created_by?: string | null
          created_expense?: boolean
          done_on?: string
          household_id?: string
          id?: string
          notes?: string | null
          plan_id?: string | null
          title?: string
          transaction_id?: string | null
          updated_at?: string
          usage_reading?: number | null
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_log_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "maintenance_log_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "maintenance_log_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_log_household_id_plan_id_fkey"
            columns: ["household_id", "plan_id"]
            isOneToOne: false
            referencedRelation: "maintenance_plan"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "maintenance_log_household_id_plan_id_fkey"
            columns: ["household_id", "plan_id"]
            isOneToOne: false
            referencedRelation: "v_maintenance_due"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "maintenance_log_household_id_transaction_id_fkey"
            columns: ["household_id", "transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transaction"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      maintenance_plan: {
        Row: {
          active: boolean
          asset_id: string
          category_id: string | null
          created_at: string
          every_days: number | null
          every_usage: number | null
          household_id: string
          id: string
          name: string
          next_due: string | null
          notes: string | null
          notify_days_before: number
          updated_at: string
          usage_unit: string | null
        }
        Insert: {
          active?: boolean
          asset_id: string
          category_id?: string | null
          created_at?: string
          every_days?: number | null
          every_usage?: number | null
          household_id: string
          id?: string
          name: string
          next_due?: string | null
          notes?: string | null
          notify_days_before?: number
          updated_at?: string
          usage_unit?: string | null
        }
        Update: {
          active?: boolean
          asset_id?: string
          category_id?: string | null
          created_at?: string
          every_days?: number | null
          every_usage?: number | null
          household_id?: string
          id?: string
          name?: string
          next_due?: string | null
          notes?: string | null
          notify_days_before?: number
          updated_at?: string
          usage_unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_plan_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "maintenance_plan_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "maintenance_plan_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "maintenance_plan_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      match_autobook: {
        Row: {
          action: string
          before: Json
          created_at: string
          household_id: string
          id: string
          kind: string
          line_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          run_id: string | null
          sms_ids: string[]
          summary: Json
          transaction_id: string | null
          undone_at: string | null
          undone_by: string | null
        }
        Insert: {
          action: string
          before?: Json
          created_at?: string
          household_id: string
          id?: string
          kind: string
          line_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          run_id?: string | null
          sms_ids?: string[]
          summary?: Json
          transaction_id?: string | null
          undone_at?: string | null
          undone_by?: string | null
        }
        Update: {
          action?: string
          before?: Json
          created_at?: string
          household_id?: string
          id?: string
          kind?: string
          line_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          run_id?: string | null
          sms_ids?: string[]
          summary?: Json
          transaction_id?: string | null
          undone_at?: string | null
          undone_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_autobook_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_autobook_household_id_run_id_fkey"
            columns: ["household_id", "run_id"]
            isOneToOne: false
            referencedRelation: "match_run"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      match_eval: {
        Row: {
          ai: Json | null
          ai_correct: boolean | null
          created_at: string
          household_id: string
          id: string
          rule: Json | null
          rule_correct: boolean | null
          target_key: string
          task: string
          truth: Json
        }
        Insert: {
          ai?: Json | null
          ai_correct?: boolean | null
          created_at?: string
          household_id: string
          id?: string
          rule?: Json | null
          rule_correct?: boolean | null
          target_key: string
          task: string
          truth: Json
        }
        Update: {
          ai?: Json | null
          ai_correct?: boolean | null
          created_at?: string
          household_id?: string
          id?: string
          rule?: Json | null
          rule_correct?: boolean | null
          target_key?: string
          task?: string
          truth?: Json
        }
        Relationships: [
          {
            foreignKeyName: "match_eval_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      match_run: {
        Row: {
          finished_at: string | null
          household_id: string
          id: string
          started_at: string
          started_by: string | null
          stats: Json
          trigger: string
        }
        Insert: {
          finished_at?: string | null
          household_id: string
          id?: string
          started_at?: string
          started_by?: string | null
          stats?: Json
          trigger: string
        }
        Update: {
          finished_at?: string | null
          household_id?: string
          id?: string
          started_at?: string
          started_by?: string | null
          stats?: Json
          trigger?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_run_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      match_setting: {
        Row: {
          ai_enabled: boolean
          ask_daily_per_person: number
          ask_enabled: boolean
          auto: Json
          auto_record: Json
          auto_record_at: string | null
          daily_requests: number
          household_id: string
          monthly_cap_usd: number
          steps: Json
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          ai_enabled?: boolean
          ask_daily_per_person?: number
          ask_enabled?: boolean
          auto?: Json
          auto_record?: Json
          auto_record_at?: string | null
          daily_requests?: number
          household_id: string
          monthly_cap_usd?: number
          steps?: Json
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ai_enabled?: boolean
          ask_daily_per_person?: number
          ask_enabled?: boolean
          auto?: Json
          auto_record?: Json
          auto_record_at?: string | null
          daily_requests?: number
          household_id?: string
          monthly_cap_usd?: number
          steps?: Json
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_setting_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: true
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      match_suggestion: {
        Row: {
          confidence: number
          correction: Json | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          household_id: string
          id: string
          input_hash: string
          line_id: string | null
          models: string[]
          pattern: string
          proposal: Json
          sms_id: string | null
          status: string
          target_key: string
          task: string
          updated_at: string
        }
        Insert: {
          confidence: number
          correction?: Json | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          household_id: string
          id?: string
          input_hash: string
          line_id?: string | null
          models?: string[]
          pattern: string
          proposal: Json
          sms_id?: string | null
          status?: string
          target_key: string
          task: string
          updated_at?: string
        }
        Update: {
          confidence?: number
          correction?: Json | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          household_id?: string
          id?: string
          input_hash?: string
          line_id?: string | null
          models?: string[]
          pattern?: string
          proposal?: Json
          sms_id?: string | null
          status?: string
          target_key?: string
          task?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_suggestion_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_suggestion_household_id_line_id_fkey"
            columns: ["household_id", "line_id"]
            isOneToOne: false
            referencedRelation: "transaction_line"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "match_suggestion_household_id_line_id_fkey"
            columns: ["household_id", "line_id"]
            isOneToOne: false
            referencedRelation: "v_asset_pending_line"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "match_suggestion_household_id_line_id_fkey"
            columns: ["household_id", "line_id"]
            isOneToOne: false
            referencedRelation: "v_line_route"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "match_suggestion_household_id_line_id_fkey"
            columns: ["household_id", "line_id"]
            isOneToOne: false
            referencedRelation: "v_spend_line"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "match_suggestion_household_id_sms_id_fkey"
            columns: ["household_id", "sms_id"]
            isOneToOne: false
            referencedRelation: "sms_message"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      media_bt_device: {
        Row: {
          address: string
          connected: boolean
          created_at: string
          device_id: string
          household_id: string
          id: string
          last_seen_at: string | null
          name: string
        }
        Insert: {
          address: string
          connected?: boolean
          created_at?: string
          device_id: string
          household_id: string
          id?: string
          last_seen_at?: string | null
          name: string
        }
        Update: {
          address?: string
          connected?: boolean
          created_at?: string
          device_id?: string
          household_id?: string
          id?: string
          last_seen_at?: string | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_bt_device_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "media_bt_device_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      media_command: {
        Row: {
          args: Json
          command: string
          created_at: string
          created_by: string | null
          device_id: string
          done_at: string | null
          error: string | null
          household_id: string
          id: string
          sent_at: string | null
          status: string
        }
        Insert: {
          args?: Json
          command: string
          created_at?: string
          created_by?: string | null
          device_id: string
          done_at?: string | null
          error?: string | null
          household_id: string
          id?: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          args?: Json
          command?: string
          created_at?: string
          created_by?: string | null
          device_id?: string
          done_at?: string | null
          error?: string | null
          household_id?: string
          id?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_command_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "media_command_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      media_inbox_trash: {
        Row: {
          created_at: string
          household_id: string
          path: string
        }
        Insert: {
          created_at?: string
          household_id: string
          path: string
        }
        Update: {
          created_at?: string
          household_id?: string
          path?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_inbox_trash_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      media_player: {
        Row: {
          at: string
          device_id: string
          duration_s: number | null
          elapsed_s: number
          household_id: string
          queue: string[]
          queue_index: number | null
          repeat: string
          shuffle: boolean
          sleep_until: string | null
          source: string
          source_name: string | null
          state: string
          track_id: string | null
          updated_at: string
          volume: number
        }
        Insert: {
          at?: string
          device_id: string
          duration_s?: number | null
          elapsed_s?: number
          household_id: string
          queue?: string[]
          queue_index?: number | null
          repeat?: string
          shuffle?: boolean
          sleep_until?: string | null
          source?: string
          source_name?: string | null
          state?: string
          track_id?: string | null
          updated_at?: string
          volume?: number
        }
        Update: {
          at?: string
          device_id?: string
          duration_s?: number | null
          elapsed_s?: number
          household_id?: string
          queue?: string[]
          queue_index?: number | null
          repeat?: string
          shuffle?: boolean
          sleep_until?: string | null
          source?: string
          source_name?: string | null
          state?: string
          track_id?: string | null
          updated_at?: string
          volume?: number
        }
        Relationships: [
          {
            foreignKeyName: "media_player_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "media_player_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_player_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "media_track"
            referencedColumns: ["id"]
          },
        ]
      }
      media_playlist: {
        Row: {
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          name: string
          sort: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          household_id: string
          id?: string
          name: string
          sort?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          name?: string
          sort?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_playlist_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      media_playlist_item: {
        Row: {
          household_id: string
          id: string
          playlist_id: string
          position: number
          track_id: string
        }
        Insert: {
          household_id: string
          id?: string
          playlist_id: string
          position: number
          track_id: string
        }
        Update: {
          household_id?: string
          id?: string
          playlist_id?: string
          position?: number
          track_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_playlist_item_household_id_playlist_id_fkey"
            columns: ["household_id", "playlist_id"]
            isOneToOne: false
            referencedRelation: "media_playlist"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "media_playlist_item_household_id_track_id_fkey"
            columns: ["household_id", "track_id"]
            isOneToOne: false
            referencedRelation: "media_track"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      media_schedule: {
        Row: {
          created_at: string
          created_by: string | null
          days: number
          device_id: string
          enabled: boolean
          fade_s: number
          household_id: string
          id: string
          name: string
          playlist_id: string | null
          shuffle: boolean
          start_time: string
          stop_after_min: number | null
          updated_at: string
          volume: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          days?: number
          device_id: string
          enabled?: boolean
          fade_s?: number
          household_id: string
          id?: string
          name: string
          playlist_id?: string | null
          shuffle?: boolean
          start_time: string
          stop_after_min?: number | null
          updated_at?: string
          volume?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          days?: number
          device_id?: string
          enabled?: boolean
          fade_s?: number
          household_id?: string
          id?: string
          name?: string
          playlist_id?: string | null
          shuffle?: boolean
          start_time?: string
          stop_after_min?: number | null
          updated_at?: string
          volume?: number
        }
        Relationships: [
          {
            foreignKeyName: "media_schedule_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "media_schedule_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_schedule_household_id_playlist_id_fkey"
            columns: ["household_id", "playlist_id"]
            isOneToOne: false
            referencedRelation: "media_playlist"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      media_token: {
        Row: {
          device_id: string
          household_id: string
          token_hash: string
        }
        Insert: {
          device_id: string
          household_id: string
          token_hash: string
        }
        Update: {
          device_id?: string
          household_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_token_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: true
            referencedRelation: "device"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_token_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      media_track: {
        Row: {
          added_by: string | null
          album: string | null
          art_path: string | null
          artist: string | null
          created_at: string
          device_file: string | null
          device_id: string
          duration_s: number | null
          error: string | null
          file_name: string | null
          household_id: string
          id: string
          inbox_path: string | null
          last_played_at: string | null
          mime: string
          on_device: boolean
          plays: number
          sent_at: string | null
          sha256: string
          size_bytes: number
          source: string
          state: string
          title: string
          track_no: number | null
          updated_at: string
        }
        Insert: {
          added_by?: string | null
          album?: string | null
          art_path?: string | null
          artist?: string | null
          created_at?: string
          device_file?: string | null
          device_id: string
          duration_s?: number | null
          error?: string | null
          file_name?: string | null
          household_id: string
          id?: string
          inbox_path?: string | null
          last_played_at?: string | null
          mime: string
          on_device?: boolean
          plays?: number
          sent_at?: string | null
          sha256: string
          size_bytes: number
          source: string
          state?: string
          title: string
          track_no?: number | null
          updated_at?: string
        }
        Update: {
          added_by?: string | null
          album?: string | null
          art_path?: string | null
          artist?: string | null
          created_at?: string
          device_file?: string | null
          device_id?: string
          duration_s?: number | null
          error?: string | null
          file_name?: string | null
          household_id?: string
          id?: string
          inbox_path?: string | null
          last_played_at?: string | null
          mime?: string
          on_device?: boolean
          plays?: number
          sent_at?: string | null
          sha256?: string
          size_bytes?: number
          source?: string
          state?: string
          title?: string
          track_no?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_track_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "media_track_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      merchant: {
        Row: {
          aliases: string[]
          created_at: string
          household_id: string
          id: string
          kind: string | null
          location_text: string | null
          name: string
          name_norm: string | null
          updated_at: string
        }
        Insert: {
          aliases?: string[]
          created_at?: string
          household_id: string
          id?: string
          kind?: string | null
          location_text?: string | null
          name: string
          name_norm?: string | null
          updated_at?: string
        }
        Update: {
          aliases?: string[]
          created_at?: string
          household_id?: string
          id?: string
          kind?: string | null
          location_text?: string | null
          name?: string
          name_norm?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "merchant_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      merchant_memory: {
        Row: {
          account_id: string | null
          category_id: string | null
          created_at: string
          hits: number
          household_id: string
          id: string
          last_used_at: string
          merchant_norm: string
        }
        Insert: {
          account_id?: string | null
          category_id?: string | null
          created_at?: string
          hits?: number
          household_id: string
          id?: string
          last_used_at?: string
          merchant_norm: string
        }
        Update: {
          account_id?: string | null
          category_id?: string | null
          created_at?: string
          hits?: number
          household_id?: string
          id?: string
          last_used_at?: string
          merchant_norm?: string
        }
        Relationships: [
          {
            foreignKeyName: "merchant_memory_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "account"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "merchant_memory_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balance"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "merchant_memory_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_month_end"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "merchant_memory_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_sms_balance_check"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "merchant_memory_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "merchant_memory_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      meter_reading: {
        Row: {
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          meter_value: number | null
          read_on: string
          recurring_id: string
          transaction_id: string | null
          units: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          household_id: string
          id?: string
          meter_value?: number | null
          read_on: string
          recurring_id: string
          transaction_id?: string | null
          units: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          meter_value?: number | null
          read_on?: string
          recurring_id?: string
          transaction_id?: string | null
          units?: number
        }
        Relationships: [
          {
            foreignKeyName: "meter_reading_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meter_reading_household_id_recurring_id_fkey"
            columns: ["household_id", "recurring_id"]
            isOneToOne: false
            referencedRelation: "recurring_rule"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "meter_reading_household_id_recurring_id_fkey"
            columns: ["household_id", "recurring_id"]
            isOneToOne: false
            referencedRelation: "v_recurring_due"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "meter_reading_household_id_recurring_id_fkey"
            columns: ["household_id", "recurring_id"]
            isOneToOne: false
            referencedRelation: "v_utility_usage"
            referencedColumns: ["household_id", "recurring_id"]
          },
          {
            foreignKeyName: "meter_reading_household_id_transaction_id_fkey"
            columns: ["household_id", "transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transaction"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      money_transaction: {
        Row: {
          account_id: string
          created_at: string
          created_by: string | null
          discount: number
          fingerprint: string
          household_id: string
          id: string
          invoice_no: string | null
          merchant_id: string | null
          notes: string | null
          occurred_at: string | null
          occurred_on: string
          payee_text: string | null
          recurring_id: string | null
          recurring_period: string | null
          related_id: string | null
          source: string
          subtotal: number | null
          to_account_id: string | null
          total: number
          type: string
          updated_at: string
        }
        Insert: {
          account_id: string
          created_at?: string
          created_by?: string | null
          discount?: number
          fingerprint: string
          household_id: string
          id?: string
          invoice_no?: string | null
          merchant_id?: string | null
          notes?: string | null
          occurred_at?: string | null
          occurred_on: string
          payee_text?: string | null
          recurring_id?: string | null
          recurring_period?: string | null
          related_id?: string | null
          source?: string
          subtotal?: number | null
          to_account_id?: string | null
          total: number
          type: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          created_at?: string
          created_by?: string | null
          discount?: number
          fingerprint?: string
          household_id?: string
          id?: string
          invoice_no?: string | null
          merchant_id?: string | null
          notes?: string | null
          occurred_at?: string | null
          occurred_on?: string
          payee_text?: string | null
          recurring_id?: string | null
          recurring_period?: string | null
          related_id?: string | null
          source?: string
          subtotal?: number | null
          to_account_id?: string | null
          total?: number
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "money_transaction_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "account"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "money_transaction_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balance"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "money_transaction_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_month_end"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "money_transaction_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_sms_balance_check"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "money_transaction_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "money_transaction_household_id_merchant_id_fkey"
            columns: ["household_id", "merchant_id"]
            isOneToOne: false
            referencedRelation: "merchant"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "money_transaction_household_id_related_id_fkey"
            columns: ["household_id", "related_id"]
            isOneToOne: false
            referencedRelation: "money_transaction"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "money_transaction_household_id_to_account_id_fkey"
            columns: ["household_id", "to_account_id"]
            isOneToOne: false
            referencedRelation: "account"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "money_transaction_household_id_to_account_id_fkey"
            columns: ["household_id", "to_account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balance"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "money_transaction_household_id_to_account_id_fkey"
            columns: ["household_id", "to_account_id"]
            isOneToOne: false
            referencedRelation: "v_account_month_end"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "money_transaction_household_id_to_account_id_fkey"
            columns: ["household_id", "to_account_id"]
            isOneToOne: false
            referencedRelation: "v_sms_balance_check"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "money_transaction_recurring_fkey"
            columns: ["household_id", "recurring_id"]
            isOneToOne: false
            referencedRelation: "recurring_rule"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "money_transaction_recurring_fkey"
            columns: ["household_id", "recurring_id"]
            isOneToOne: false
            referencedRelation: "v_recurring_due"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "money_transaction_recurring_fkey"
            columns: ["household_id", "recurring_id"]
            isOneToOne: false
            referencedRelation: "v_utility_usage"
            referencedColumns: ["household_id", "recurring_id"]
          },
        ]
      }
      move_op: {
        Row: {
          actor: string | null
          client_at: string | null
          created_at: string
          from_id: string | null
          household_id: string
          item_id: string
          kind: string
          op_id: string
          result: Json
          to_id: string | null
        }
        Insert: {
          actor?: string | null
          client_at?: string | null
          created_at?: string
          from_id?: string | null
          household_id: string
          item_id: string
          kind: string
          op_id: string
          result: Json
          to_id?: string | null
        }
        Update: {
          actor?: string | null
          client_at?: string | null
          created_at?: string
          from_id?: string | null
          household_id?: string
          item_id?: string
          kind?: string
          op_id?: string
          result?: Json
          to_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "move_op_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      nfc_tag: {
        Row: {
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          last_seen_at: string | null
          location_id: string
          uid: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          household_id: string
          id?: string
          last_seen_at?: string | null
          location_id: string
          uid: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          last_seen_at?: string | null
          location_id?: string
          uid?: string
        }
        Relationships: [
          {
            foreignKeyName: "nfc_tag_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nfc_tag_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: true
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "nfc_tag_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: true
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
        ]
      }
      payee_category: {
        Row: {
          category_id: string
          household_id: string
          id: string
          payee_norm: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          category_id: string
          household_id: string
          id?: string
          payee_norm: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          category_id?: string
          household_id?: string
          id?: string
          payee_norm?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payee_category_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "payee_category_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      place_type: {
        Row: {
          archived: boolean
          created_at: string
          created_by: string | null
          household_id: string
          icon: string
          id: string
          name: string
          sort: number
          updated_at: string
        }
        Insert: {
          archived?: boolean
          created_at?: string
          created_by?: string | null
          household_id: string
          icon?: string
          id?: string
          name: string
          sort?: number
          updated_at?: string
        }
        Update: {
          archived?: boolean
          created_at?: string
          created_by?: string | null
          household_id?: string
          icon?: string
          id?: string
          name?: string
          sort?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_type_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      product: {
        Row: {
          archived: boolean
          attributes: Json
          category_id: string | null
          code: string
          created_at: string
          created_by: string | null
          default_due_days: number | null
          default_location_id: string | null
          due_days_after_open: number | null
          due_days_frozen: number | null
          due_type: string
          household_id: string
          id: string
          merged_into_id: string | null
          min_qty: number | null
          name: string
          name_si: string | null
          notes: string | null
          parent_id: string | null
          purchase_unit_id: string | null
          quick_consume_qty: number
          reorder_qty: number | null
          stock_unit_id: string
          treat_opened_as_out: boolean
          updated_at: string
        }
        Insert: {
          archived?: boolean
          attributes?: Json
          category_id?: string | null
          code: string
          created_at?: string
          created_by?: string | null
          default_due_days?: number | null
          default_location_id?: string | null
          due_days_after_open?: number | null
          due_days_frozen?: number | null
          due_type?: string
          household_id: string
          id?: string
          merged_into_id?: string | null
          min_qty?: number | null
          name: string
          name_si?: string | null
          notes?: string | null
          parent_id?: string | null
          purchase_unit_id?: string | null
          quick_consume_qty?: number
          reorder_qty?: number | null
          stock_unit_id: string
          treat_opened_as_out?: boolean
          updated_at?: string
        }
        Update: {
          archived?: boolean
          attributes?: Json
          category_id?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          default_due_days?: number | null
          default_location_id?: string | null
          due_days_after_open?: number | null
          due_days_frozen?: number | null
          due_type?: string
          household_id?: string
          id?: string
          merged_into_id?: string | null
          min_qty?: number | null
          name?: string
          name_si?: string | null
          notes?: string | null
          parent_id?: string | null
          purchase_unit_id?: string | null
          quick_consume_qty?: number
          reorder_qty?: number | null
          stock_unit_id?: string
          treat_opened_as_out?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "product_household_id_default_location_id_fkey"
            columns: ["household_id", "default_location_id"]
            isOneToOne: false
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "product_household_id_default_location_id_fkey"
            columns: ["household_id", "default_location_id"]
            isOneToOne: false
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
          {
            foreignKeyName: "product_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "product_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "product_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "product_merged_into_fk"
            columns: ["household_id", "merged_into_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "product_merged_into_fk"
            columns: ["household_id", "merged_into_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "product_merged_into_fk"
            columns: ["household_id", "merged_into_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "product_purchase_unit_id_fkey"
            columns: ["purchase_unit_id"]
            isOneToOne: false
            referencedRelation: "unit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_stock_unit_id_fkey"
            columns: ["stock_unit_id"]
            isOneToOne: false
            referencedRelation: "unit"
            referencedColumns: ["id"]
          },
        ]
      }
      product_alias: {
        Row: {
          alias_norm: string
          created_at: string
          destiny: string
          hits: number
          household_id: string
          id: string
          last_used_at: string
          merchant_id: string | null
          product_id: string | null
        }
        Insert: {
          alias_norm: string
          created_at?: string
          destiny: string
          hits?: number
          household_id: string
          id?: string
          last_used_at?: string
          merchant_id?: string | null
          product_id?: string | null
        }
        Update: {
          alias_norm?: string
          created_at?: string
          destiny?: string
          hits?: number
          household_id?: string
          id?: string
          last_used_at?: string
          merchant_id?: string | null
          product_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_alias_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_alias_household_id_merchant_id_fkey"
            columns: ["household_id", "merchant_id"]
            isOneToOne: false
            referencedRelation: "merchant"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "product_alias_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "product_alias_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "product_alias_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
        ]
      }
      product_barcode: {
        Row: {
          barcode: string
          created_at: string
          household_id: string
          id: string
          merchant_id: string | null
          note: string | null
          product_id: string
          qty: number
          unit_id: string | null
        }
        Insert: {
          barcode: string
          created_at?: string
          household_id: string
          id?: string
          merchant_id?: string | null
          note?: string | null
          product_id: string
          qty?: number
          unit_id?: string | null
        }
        Update: {
          barcode?: string
          created_at?: string
          household_id?: string
          id?: string
          merchant_id?: string | null
          note?: string | null
          product_id?: string
          qty?: number
          unit_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_barcode_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_barcode_household_id_merchant_id_fkey"
            columns: ["household_id", "merchant_id"]
            isOneToOne: false
            referencedRelation: "merchant"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "product_barcode_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "product_barcode_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "product_barcode_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "product_barcode_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "unit"
            referencedColumns: ["id"]
          },
        ]
      }
      product_unit_conversion: {
        Row: {
          created_at: string
          factor: number
          from_unit_id: string
          household_id: string
          product_id: string
          to_unit_id: string
        }
        Insert: {
          created_at?: string
          factor: number
          from_unit_id: string
          household_id: string
          product_id: string
          to_unit_id: string
        }
        Update: {
          created_at?: string
          factor?: number
          from_unit_id?: string
          household_id?: string
          product_id?: string
          to_unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_unit_conversion_from_unit_id_fkey"
            columns: ["from_unit_id"]
            isOneToOne: false
            referencedRelation: "unit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_unit_conversion_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_unit_conversion_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "product_unit_conversion_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "product_unit_conversion_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "product_unit_conversion_to_unit_id_fkey"
            columns: ["to_unit_id"]
            isOneToOne: false
            referencedRelation: "unit"
            referencedColumns: ["id"]
          },
        ]
      }
      push_run: {
        Row: {
          created_at: string
          failed: number
          finished_at: string | null
          household_id: string
          id: string
          items: number
          run_on: string
          sent: number
        }
        Insert: {
          created_at?: string
          failed?: number
          finished_at?: string | null
          household_id: string
          id?: string
          items?: number
          run_on: string
          sent?: number
        }
        Update: {
          created_at?: string
          failed?: number
          finished_at?: string | null
          household_id?: string
          id?: string
          items?: number
          run_on?: string
          sent?: number
        }
        Relationships: [
          {
            foreignKeyName: "push_run_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscription: {
        Row: {
          auth: string
          created_at: string
          enabled: boolean
          endpoint: string
          fail_count: number
          household_id: string
          id: string
          label: string | null
          last_error: string | null
          last_ok_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          enabled?: boolean
          endpoint: string
          fail_count?: number
          household_id: string
          id?: string
          label?: string | null
          last_error?: string | null
          last_ok_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id?: string
        }
        Update: {
          auth?: string
          created_at?: string
          enabled?: boolean
          endpoint?: string
          fail_count?: number
          household_id?: string
          id?: string
          label?: string | null
          last_error?: string | null
          last_ok_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscription_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_subscription_household_id_user_id_fkey"
            columns: ["household_id", "user_id"]
            isOneToOne: false
            referencedRelation: "household_member"
            referencedColumns: ["household_id", "user_id"]
          },
        ]
      }
      quick_entry: {
        Row: {
          actor: string | null
          amount: number
          client_at: string
          created_at: string
          household_id: string
          kind: string
          op_id: string
          tile_id: string | null
          transaction_id: string | null
        }
        Insert: {
          actor?: string | null
          amount: number
          client_at: string
          created_at?: string
          household_id: string
          kind?: string
          op_id: string
          tile_id?: string | null
          transaction_id?: string | null
        }
        Update: {
          actor?: string | null
          amount?: number
          client_at?: string
          created_at?: string
          household_id?: string
          kind?: string
          op_id?: string
          tile_id?: string | null
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quick_entry_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quick_entry_household_id_tile_id_fkey"
            columns: ["household_id", "tile_id"]
            isOneToOne: false
            referencedRelation: "quick_tile"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "quick_entry_household_id_transaction_id_fkey"
            columns: ["household_id", "transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transaction"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      quick_prefs: {
        Row: {
          cash_account_id: string | null
          cash_check: boolean
          cash_checked_on: string | null
          created_at: string
          hand: string
          household_id: string
          order_mode: string
          updated_at: string
          user_id: string
        }
        Insert: {
          cash_account_id?: string | null
          cash_check?: boolean
          cash_checked_on?: string | null
          created_at?: string
          hand?: string
          household_id: string
          order_mode?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          cash_account_id?: string | null
          cash_check?: boolean
          cash_checked_on?: string | null
          created_at?: string
          hand?: string
          household_id?: string
          order_mode?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quick_prefs_household_id_cash_account_id_fkey"
            columns: ["household_id", "cash_account_id"]
            isOneToOne: false
            referencedRelation: "account"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "quick_prefs_household_id_cash_account_id_fkey"
            columns: ["household_id", "cash_account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balance"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "quick_prefs_household_id_cash_account_id_fkey"
            columns: ["household_id", "cash_account_id"]
            isOneToOne: false
            referencedRelation: "v_account_month_end"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "quick_prefs_household_id_cash_account_id_fkey"
            columns: ["household_id", "cash_account_id"]
            isOneToOne: false
            referencedRelation: "v_sms_balance_check"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "quick_prefs_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      quick_tile: {
        Row: {
          category_id: string | null
          created_at: string
          hidden: boolean
          household_id: string
          icon: string | null
          id: string
          key: string | null
          kind: string
          label: string | null
          sort: number
          updated_at: string
          user_id: string
          usual_amount: number | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          hidden?: boolean
          household_id: string
          icon?: string | null
          id?: string
          key?: string | null
          kind?: string
          label?: string | null
          sort?: number
          updated_at?: string
          user_id?: string
          usual_amount?: number | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          hidden?: boolean
          household_id?: string
          icon?: string | null
          id?: string
          key?: string | null
          kind?: string
          label?: string | null
          sort?: number
          updated_at?: string
          user_id?: string
          usual_amount?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "quick_tile_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "quick_tile_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_rule: {
        Row: {
          account_id: string | null
          active: boolean
          asset_id: string | null
          category_id: string | null
          created_at: string
          created_by: string | null
          every_n: number
          every_unit: string
          expected_amount: number | null
          first_due: string
          household_id: string
          id: string
          name: string
          notes: string | null
          notify_days_before: number
          payee_text: string | null
          type: string
          updated_at: string
          usage_unit: string | null
        }
        Insert: {
          account_id?: string | null
          active?: boolean
          asset_id?: string | null
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          every_n?: number
          every_unit?: string
          expected_amount?: number | null
          first_due: string
          household_id: string
          id?: string
          name: string
          notes?: string | null
          notify_days_before?: number
          payee_text?: string | null
          type?: string
          updated_at?: string
          usage_unit?: string | null
        }
        Update: {
          account_id?: string | null
          active?: boolean
          asset_id?: string | null
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          every_n?: number
          every_unit?: string
          expected_amount?: number | null
          first_due?: string
          household_id?: string
          id?: string
          name?: string
          notes?: string | null
          notify_days_before?: number
          payee_text?: string | null
          type?: string
          updated_at?: string
          usage_unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recurring_rule_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "account"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balance"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_month_end"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_sms_balance_check"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_skip: {
        Row: {
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          period: string
          rule_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          household_id: string
          id?: string
          period: string
          rule_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          period?: string
          rule_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_skip_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_skip_household_id_rule_id_fkey"
            columns: ["household_id", "rule_id"]
            isOneToOne: false
            referencedRelation: "recurring_rule"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "recurring_skip_household_id_rule_id_fkey"
            columns: ["household_id", "rule_id"]
            isOneToOne: false
            referencedRelation: "v_recurring_due"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "recurring_skip_household_id_rule_id_fkey"
            columns: ["household_id", "rule_id"]
            isOneToOne: false
            referencedRelation: "v_utility_usage"
            referencedColumns: ["household_id", "recurring_id"]
          },
        ]
      }
      scale_reading: {
        Row: {
          actor: string | null
          at: string
          correlation_id: string | null
          decided_at: string | null
          decided_by: string | null
          decision: Json | null
          delta_g: number | null
          device_id: string | null
          epoch: number | null
          error_code: string | null
          gross_g: number | null
          household_id: string
          id: string
          location_id: string | null
          moved_g: number | null
          net_g: number | null
          op_id: string | null
          pending_g: number | null
          product_id: string | null
          received_at: string
          result: Json
          seq: number | null
          status: string
          stock_before_g: number | null
          tare_g: number | null
          time_estimated: boolean
          uid: string | null
        }
        Insert: {
          actor?: string | null
          at: string
          correlation_id?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision?: Json | null
          delta_g?: number | null
          device_id?: string | null
          epoch?: number | null
          error_code?: string | null
          gross_g?: number | null
          household_id: string
          id?: string
          location_id?: string | null
          moved_g?: number | null
          net_g?: number | null
          op_id?: string | null
          pending_g?: number | null
          product_id?: string | null
          received_at?: string
          result: Json
          seq?: number | null
          status: string
          stock_before_g?: number | null
          tare_g?: number | null
          time_estimated?: boolean
          uid?: string | null
        }
        Update: {
          actor?: string | null
          at?: string
          correlation_id?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision?: Json | null
          delta_g?: number | null
          device_id?: string | null
          epoch?: number | null
          error_code?: string | null
          gross_g?: number | null
          household_id?: string
          id?: string
          location_id?: string | null
          moved_g?: number | null
          net_g?: number | null
          op_id?: string | null
          pending_g?: number | null
          product_id?: string | null
          received_at?: string
          result?: Json
          seq?: number | null
          status?: string
          stock_before_g?: number | null
          tare_g?: number | null
          time_estimated?: boolean
          uid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scale_reading_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "scale_reading_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scale_reading_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "scale_reading_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
          {
            foreignKeyName: "scale_reading_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "scale_reading_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "scale_reading_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
        ]
      }
      scan_file: {
        Row: {
          asset_id: string | null
          bill_fps: string[]
          doc_type: string | null
          drive_file_id: string
          household_id: string
          id: string
          ignored_at: string | null
          ignored_by: string | null
          imported_at: string | null
          mime: string
          modified_at: string
          name: string
          parse_error: string | null
          payload: Json | null
          seen_at: string
          updated_at: string
        }
        Insert: {
          asset_id?: string | null
          bill_fps?: string[]
          doc_type?: string | null
          drive_file_id: string
          household_id: string
          id?: string
          ignored_at?: string | null
          ignored_by?: string | null
          imported_at?: string | null
          mime: string
          modified_at: string
          name: string
          parse_error?: string | null
          payload?: Json | null
          seen_at?: string
          updated_at?: string
        }
        Update: {
          asset_id?: string | null
          bill_fps?: string[]
          doc_type?: string | null
          drive_file_id?: string
          household_id?: string
          id?: string
          ignored_at?: string | null
          ignored_by?: string | null
          imported_at?: string | null
          mime?: string
          modified_at?: string
          name?: string
          parse_error?: string | null
          payload?: Json | null
          seen_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scan_file_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "scan_file_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "scan_file_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      scanner_token: {
        Row: {
          device_id: string
          household_id: string
          token_hash: string
        }
        Insert: {
          device_id: string
          household_id: string
          token_hash: string
        }
        Update: {
          device_id?: string
          household_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "scanner_token_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: true
            referencedRelation: "device"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scanner_token_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_list_item: {
        Row: {
          created_at: string
          created_by: string | null
          dismissed: boolean
          done: boolean
          done_at: string | null
          done_by: string | null
          done_by_line: string | null
          free_text: string | null
          household_id: string
          id: string
          list: string
          note: string | null
          product_id: string | null
          qty: number | null
          source: string
          unit_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          dismissed?: boolean
          done?: boolean
          done_at?: string | null
          done_by?: string | null
          done_by_line?: string | null
          free_text?: string | null
          household_id: string
          id?: string
          list?: string
          note?: string | null
          product_id?: string | null
          qty?: number | null
          source?: string
          unit_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dismissed?: boolean
          done?: boolean
          done_at?: string | null
          done_by?: string | null
          done_by_line?: string | null
          free_text?: string | null
          household_id?: string
          id?: string
          list?: string
          note?: string | null
          product_id?: string | null
          qty?: number | null
          source?: string
          unit_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopping_list_item_household_id_done_by_line_fkey"
            columns: ["household_id", "done_by_line"]
            isOneToOne: false
            referencedRelation: "transaction_line"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_done_by_line_fkey"
            columns: ["household_id", "done_by_line"]
            isOneToOne: false
            referencedRelation: "v_asset_pending_line"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_done_by_line_fkey"
            columns: ["household_id", "done_by_line"]
            isOneToOne: false
            referencedRelation: "v_line_route"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_done_by_line_fkey"
            columns: ["household_id", "done_by_line"]
            isOneToOne: false
            referencedRelation: "v_spend_line"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "shopping_list_item_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "unit"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_device: {
        Row: {
          created_at: string
          created_by: string | null
          dropped_count: number
          household_id: string
          id: string
          last_rejected_at: string | null
          last_rejected_sender: string | null
          last_seen_at: string | null
          message_count: number
          name: string
          revoked_at: string | null
          token_hash: string
          token_hint: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          dropped_count?: number
          household_id: string
          id?: string
          last_rejected_at?: string | null
          last_rejected_sender?: string | null
          last_seen_at?: string | null
          message_count?: number
          name: string
          revoked_at?: string | null
          token_hash: string
          token_hint: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dropped_count?: number
          household_id?: string
          id?: string
          last_rejected_at?: string | null
          last_rejected_sender?: string | null
          last_seen_at?: string | null
          message_count?: number
          name?: string
          revoked_at?: string | null
          token_hash?: string
          token_hint?: string
        }
        Relationships: [
          {
            foreignKeyName: "sms_device_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_message: {
        Row: {
          account_id: string | null
          amount: number | null
          balance_after: number | null
          bank_txn_id: string | null
          body: string
          channel: string
          created_at: string
          currency: string
          device_id: string | null
          fingerprint: string
          household_id: string
          id: string
          ignored: boolean
          institution: string | null
          kind: string
          last_digits: string | null
          merchant_text: string | null
          occurred_at: string | null
          occurred_on: string
          parser: string | null
          parser_version: number | null
          received_at: string
          reviewed_at: string | null
          reviewed_by: string | null
          sender: string
          transaction_id: string | null
        }
        Insert: {
          account_id?: string | null
          amount?: number | null
          balance_after?: number | null
          bank_txn_id?: string | null
          body: string
          channel: string
          created_at?: string
          currency?: string
          device_id?: string | null
          fingerprint: string
          household_id: string
          id?: string
          ignored?: boolean
          institution?: string | null
          kind: string
          last_digits?: string | null
          merchant_text?: string | null
          occurred_at?: string | null
          occurred_on: string
          parser?: string | null
          parser_version?: number | null
          received_at: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          sender: string
          transaction_id?: string | null
        }
        Update: {
          account_id?: string | null
          amount?: number | null
          balance_after?: number | null
          bank_txn_id?: string | null
          body?: string
          channel?: string
          created_at?: string
          currency?: string
          device_id?: string | null
          fingerprint?: string
          household_id?: string
          id?: string
          ignored?: boolean
          institution?: string | null
          kind?: string
          last_digits?: string | null
          merchant_text?: string | null
          occurred_at?: string | null
          occurred_on?: string
          parser?: string | null
          parser_version?: number | null
          received_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          sender?: string
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sms_message_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "account"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "sms_message_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balance"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "sms_message_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_month_end"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "sms_message_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_sms_balance_check"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "sms_message_household_id_device_id_fkey"
            columns: ["household_id", "device_id"]
            isOneToOne: false
            referencedRelation: "sms_device"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "sms_message_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sms_message_household_id_transaction_id_fkey"
            columns: ["household_id", "transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transaction"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      stock_lot: {
        Row: {
          code: string | null
          created_at: string
          created_by: string | null
          due_date: string | null
          household_id: string
          id: string
          location_id: string | null
          note: string | null
          opened_at: string | null
          product_id: string
          purchased_on: string | null
          qty_initial: number
          qty_remaining: number
          split_from_id: string | null
          status: string | null
          transaction_line_id: string | null
          unit_cost: number | null
          updated_at: string
        }
        Insert: {
          code?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          household_id: string
          id?: string
          location_id?: string | null
          note?: string | null
          opened_at?: string | null
          product_id: string
          purchased_on?: string | null
          qty_initial: number
          qty_remaining?: number
          split_from_id?: string | null
          status?: string | null
          transaction_line_id?: string | null
          unit_cost?: number | null
          updated_at?: string
        }
        Update: {
          code?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          household_id?: string
          id?: string
          location_id?: string | null
          note?: string | null
          opened_at?: string | null
          product_id?: string
          purchased_on?: string | null
          qty_initial?: number
          qty_remaining?: number
          split_from_id?: string | null
          status?: string | null
          transaction_line_id?: string | null
          unit_cost?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_lot_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_split_from_id_fkey"
            columns: ["household_id", "split_from_id"]
            isOneToOne: false
            referencedRelation: "stock_lot"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "transaction_line"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "v_asset_pending_line"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "v_line_route"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "v_spend_line"
            referencedColumns: ["household_id", "line_id"]
          },
        ]
      }
      stock_movement: {
        Row: {
          actor: string | null
          correlation_id: string
          created_at: string
          delta: number
          household_id: string
          id: string
          location_id: string | null
          lot_id: string
          meta: Json | null
          note: string | null
          product_id: string
          reason: string
          reverses_id: string | null
          seq: number
          unit_cost: number | null
        }
        Insert: {
          actor?: string | null
          correlation_id: string
          created_at?: string
          delta: number
          household_id: string
          id?: string
          location_id?: string | null
          lot_id: string
          meta?: Json | null
          note?: string | null
          product_id: string
          reason: string
          reverses_id?: string | null
          seq?: never
          unit_cost?: number | null
        }
        Update: {
          actor?: string | null
          correlation_id?: string
          created_at?: string
          delta?: number
          household_id?: string
          id?: string
          location_id?: string | null
          lot_id?: string
          meta?: Json | null
          note?: string | null
          product_id?: string
          reason?: string
          reverses_id?: string | null
          seq?: never
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_movement_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_lot_id_fkey"
            columns: ["household_id", "lot_id"]
            isOneToOne: false
            referencedRelation: "stock_lot"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_reverses_id_fkey"
            columns: ["household_id", "reverses_id"]
            isOneToOne: false
            referencedRelation: "stock_movement"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_reverses_id_fkey"
            columns: ["household_id", "reverses_id"]
            isOneToOne: false
            referencedRelation: "v_stock_journal"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      stock_op: {
        Row: {
          action: string
          actor: string | null
          client_at: string | null
          correlation_id: string
          created_at: string
          household_id: string
          op_id: string
          result: Json
        }
        Insert: {
          action: string
          actor?: string | null
          client_at?: string | null
          correlation_id: string
          created_at?: string
          household_id: string
          op_id: string
          result: Json
        }
        Update: {
          action?: string
          actor?: string | null
          client_at?: string | null
          correlation_id?: string
          created_at?: string
          household_id?: string
          op_id?: string
          result?: Json
        }
        Relationships: [
          {
            foreignKeyName: "stock_op_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      tag: {
        Row: {
          color: string | null
          created_at: string
          household_id: string
          id: string
          name: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          household_id: string
          id?: string
          name: string
        }
        Update: {
          color?: string | null
          created_at?: string
          household_id?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "tag_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      transaction_line: {
        Row: {
          amount: number
          base_qty: number | null
          category_id: string | null
          destiny: string | null
          fingerprint: string
          household_id: string
          id: string
          line_no: number
          price_per_base: number | null
          product_id: string | null
          qty: number | null
          raw_name: string
          transaction_id: string
          unit_id: string | null
          unit_price: number | null
          unit_text: string | null
        }
        Insert: {
          amount: number
          base_qty?: number | null
          category_id?: string | null
          destiny?: string | null
          fingerprint: string
          household_id: string
          id?: string
          line_no: number
          price_per_base?: number | null
          product_id?: string | null
          qty?: number | null
          raw_name: string
          transaction_id: string
          unit_id?: string | null
          unit_price?: number | null
          unit_text?: string | null
        }
        Update: {
          amount?: number
          base_qty?: number | null
          category_id?: string | null
          destiny?: string | null
          fingerprint?: string
          household_id?: string
          id?: string
          line_no?: number
          price_per_base?: number | null
          product_id?: string | null
          qty?: number | null
          raw_name?: string
          transaction_id?: string
          unit_id?: string | null
          unit_price?: number | null
          unit_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transaction_line_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "transaction_line_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_line_household_id_transaction_id_fkey"
            columns: ["household_id", "transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transaction"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "transaction_line_product_fk"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "transaction_line_product_fk"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "transaction_line_product_fk"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "transaction_line_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "unit"
            referencedColumns: ["id"]
          },
        ]
      }
      unit: {
        Row: {
          aliases: string[]
          code: string
          created_at: string
          dimension: string
          household_id: string | null
          id: string
          name: string
          to_base: number
        }
        Insert: {
          aliases?: string[]
          code: string
          created_at?: string
          dimension: string
          household_id?: string | null
          id?: string
          name: string
          to_base: number
        }
        Update: {
          aliases?: string[]
          code?: string
          created_at?: string
          dimension?: string
          household_id?: string | null
          id?: string
          name?: string
          to_base?: number
        }
        Relationships: [
          {
            foreignKeyName: "unit_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_account_balance: {
        Row: {
          account_id: string | null
          available: number | null
          balance: number | null
          household_id: string | null
          is_set_up: boolean | null
          last_on: string | null
          transaction_count: number | null
        }
        Relationships: [
          {
            foreignKeyName: "account_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_account_effect: {
        Row: {
          account_id: string | null
          effect: number | null
          household_id: string | null
          occurred_on: string | null
          transaction_id: string | null
        }
        Relationships: []
      }
      v_account_month_end: {
        Row: {
          account_id: string | null
          account_name: string | null
          balance: number | null
          household_id: string | null
          kind: string | null
          month: string | null
        }
        Relationships: [
          {
            foreignKeyName: "account_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_activity: {
        Row: {
          actor: string | null
          actor_name: string | null
          at: string | null
          entity_id: string | null
          entity_type: string | null
          household_id: string | null
          id: number | null
          payload: Json | null
          summary: string | null
          verb: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_ai_cost_month: {
        Row: {
          cost_usd: number | null
          failed: number | null
          household_id: string | null
          input_tokens: number | null
          model: string | null
          month: string | null
          output_tokens: number | null
          provider: string | null
          requests: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_asset: {
        Row: {
          archived: boolean | null
          asset_no: number | null
          bill_date: string | null
          bill_id: string | null
          bill_payee: string | null
          book_value: number | null
          category_id: string | null
          category_name: string | null
          category_parent_id: string | null
          category_parent_name: string | null
          code: string | null
          condition: string | null
          cost_of_ownership: number | null
          cost_per_month: number | null
          created_at: string | null
          created_by: string | null
          current_value: number | null
          custom: Json | null
          description: string | null
          gone_note: string | null
          gone_on: string | null
          household_id: string | null
          id: string | null
          insurance_notes: string | null
          insured: boolean | null
          last_maintained_on: string | null
          lent_on: string | null
          lent_to: string | null
          lifetime_warranty: boolean | null
          location_id: string | null
          location_path: string | null
          maintenance_cost: number | null
          manufacturer: string | null
          model_no: string | null
          months_owned: number | null
          name: string | null
          next_due: string | null
          parent_asset_no: number | null
          parent_id: string | null
          parent_name: string | null
          parts: number | null
          place_private: boolean | null
          purchase_price: number | null
          purchased_on: string | null
          quantity: number | null
          sale_gain: number | null
          sale_transaction_id: string | null
          salvage_value: number | null
          serial_no: string | null
          sold_on: string | null
          sold_price: number | null
          sold_to: string | null
          status: string | null
          tag: string | null
          tag_ids: string[] | null
          tag_names: string[] | null
          today: string | null
          transaction_line_id: string | null
          updated_at: string | null
          useful_life_months: number | null
          valuable: boolean | null
          vendor: string | null
          warranty_days_left: number | null
          warranty_notes: string | null
          warranty_until: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_household_id_sale_transaction_id_fkey"
            columns: ["household_id", "sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transaction"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "transaction_line"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "asset_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "v_asset_pending_line"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "asset_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "v_line_route"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "asset_household_id_transaction_line_id_fkey"
            columns: ["household_id", "transaction_line_id"]
            isOneToOne: false
            referencedRelation: "v_spend_line"
            referencedColumns: ["household_id", "line_id"]
          },
        ]
      }
      v_asset_pending_line: {
        Row: {
          account_id: string | null
          amount: number | null
          category_id: string | null
          category_name: string | null
          household_id: string | null
          line_id: string | null
          line_no: number | null
          occurred_at: string | null
          occurred_on: string | null
          payee_text: string | null
          qty: number | null
          raw_name: string | null
          source: string | null
          transaction_id: string | null
          unit_text: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transaction_line_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "transaction_line_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_line_household_id_transaction_id_fkey"
            columns: ["household_id", "transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transaction"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      v_label_sheet: {
        Row: {
          created_at: string | null
          format: string | null
          household_id: string | null
          id: string | null
          last_printed_at: string | null
          print_count: number | null
          retired: number | null
          sheet_no: number | null
          slots: number | null
          unused: number | null
          used: number | null
        }
        Relationships: [
          {
            foreignKeyName: "label_sheet_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_line_route: {
        Row: {
          destiny: string | null
          first_lot_id: string | null
          household_id: string | null
          line_id: string | null
          line_no: number | null
          lots: number | null
          product_id: string | null
          product_name: string | null
          qty_initial: number | null
          qty_remaining: number | null
          stock_unit_code: string | null
          transaction_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transaction_line_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_line_household_id_transaction_id_fkey"
            columns: ["household_id", "transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transaction"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "transaction_line_product_fk"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "transaction_line_product_fk"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "transaction_line_product_fk"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
        ]
      }
      v_location_contents: {
        Row: {
          asset_value: number | null
          assets: number | null
          household_id: string | null
          last_touched: string | null
          location_id: string | null
          lots: number | null
          name: string | null
          parent_id: string | null
          path: string | null
          products: number | null
          stale_assets: number | null
          stale_lots: number | null
          stock_value: number | null
        }
        Relationships: [
          {
            foreignKeyName: "location_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "location_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "location_household_id_parent_id_fkey"
            columns: ["household_id", "parent_id"]
            isOneToOne: false
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
        ]
      }
      v_maintenance_due: {
        Row: {
          active: boolean | null
          asset_id: string | null
          asset_name: string | null
          asset_no: number | null
          asset_status: string | null
          category_id: string | null
          days_left: number | null
          every_days: number | null
          every_usage: number | null
          household_id: string | null
          id: string | null
          last_done_on: string | null
          name: string | null
          next_due: string | null
          notes: string | null
          notify_days_before: number | null
          usage_unit: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_plan_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "maintenance_plan_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "maintenance_plan_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "maintenance_plan_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_match_accuracy: {
        Row: {
          ai_answered: number | null
          ai_correct: number | null
          ai_main_correct: number | null
          contradicted_n: number | null
          evidence_n: number | null
          household_id: string | null
          n: number | null
          no_shop_n: number | null
          rule_answered: number | null
          rule_correct: number | null
          sure_correct: number | null
          sure_n: number | null
          task: string | null
          tested_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_eval_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_match_accuracy_pattern: {
        Row: {
          correct: number | null
          household_id: string | null
          n: number | null
          pattern: string | null
          task: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_eval_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_match_decisions: {
        Row: {
          accepted: number | null
          changed: number | null
          household_id: string | null
          n: number | null
          pattern: string | null
          pending: number | null
          rejected: number | null
          task: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_suggestion_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_monthly_cashflow: {
        Row: {
          bills: number | null
          household_id: string | null
          income: number | null
          month: string | null
          net: number | null
          spent: number | null
        }
        Relationships: [
          {
            foreignKeyName: "money_transaction_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_product_price: {
        Row: {
          household_id: string | null
          last_bought_on: string | null
          last_unit_cost: number | null
          merchant_id: string | null
          merchant_name: string | null
          min_unit_cost_180d: number | null
          product_id: string | null
          times: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_lot_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
        ]
      }
      v_product_price_month: {
        Row: {
          category_id: string | null
          household_id: string | null
          lots: number | null
          merchant_id: string | null
          merchant_name: string | null
          month: string | null
          product_id: string | null
          product_name: string | null
          qty: number | null
          spent: number | null
          unit_code: string | null
          unit_cost: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_lot_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
        ]
      }
      v_product_stock: {
        Row: {
          below_min: boolean | null
          household_id: string | null
          last_unit_cost: number | null
          lots: number | null
          next_due: string | null
          product_id: string | null
          qty: number | null
          qty_effective: number | null
          qty_opened: number | null
          unpriced_qty: number | null
          value: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_product_velocity: {
        Row: {
          below_min: boolean | null
          days_to_empty: number | null
          first_used_on: string | null
          household_id: string | null
          last_used_on: string | null
          min_qty: number | null
          per_day: number | null
          product_id: string | null
          product_name: string | null
          qty: number | null
          qty_effective: number | null
          unit_code: string | null
          used_30: number | null
          used_90: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_recurring_due: {
        Row: {
          account_id: string | null
          account_name: string | null
          active: boolean | null
          asset_id: string | null
          asset_name: string | null
          category_id: string | null
          category_name: string | null
          created_at: string | null
          days_left: number | null
          every_n: number | null
          every_unit: string | null
          expected_amount: number | null
          first_due: string | null
          household_id: string | null
          id: string | null
          last_amount: number | null
          last_paid_on: string | null
          last_period: string | null
          last_skipped: string | null
          last_transaction_id: string | null
          name: string | null
          next_due: string | null
          notes: string | null
          notify_days_before: number | null
          payee_text: string | null
          payments: number | null
          today: string | null
          top_category_id: string | null
          type: string | null
          usage_unit: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recurring_rule_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "account"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balance"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_account_month_end"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_account_id_fkey"
            columns: ["household_id", "account_id"]
            isOneToOne: false
            referencedRelation: "v_sms_balance_check"
            referencedColumns: ["household_id", "account_id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "recurring_rule_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_scan_file: {
        Row: {
          asset_id: string | null
          bill_fps: string[] | null
          bills_imported: number | null
          bills_total: number | null
          doc_type: string | null
          drive_file_id: string | null
          household_id: string | null
          id: string | null
          ignored_at: string | null
          imported_at: string | null
          mime: string | null
          modified_at: string | null
          name: string | null
          parse_error: string | null
          payload: Json | null
          seen_at: string | null
          status: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scan_file_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "scan_file_household_id_asset_id_fkey"
            columns: ["household_id", "asset_id"]
            isOneToOne: false
            referencedRelation: "v_asset"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "scan_file_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_shopping_list: {
        Row: {
          below_min: boolean | null
          best_bought_on: string | null
          best_merchant: string | null
          best_unit_cost: number | null
          bought_at: string | null
          bought_on: string | null
          bought_transaction_id: string | null
          created_at: string | null
          created_by: string | null
          dismissed: boolean | null
          done: boolean | null
          done_at: string | null
          done_by: string | null
          done_by_line: string | null
          free_text: string | null
          household_id: string | null
          id: string | null
          list: string | null
          min_qty: number | null
          note: string | null
          product_id: string | null
          product_name: string | null
          qty: number | null
          source: string | null
          stock_qty: number | null
          stock_unit_code: string | null
          stock_unit_id: string | null
          unit_code: string | null
          unit_id: string | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_stock_unit_id_fkey"
            columns: ["stock_unit_id"]
            isOneToOne: false
            referencedRelation: "unit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_done_by_line_fkey"
            columns: ["household_id", "done_by_line"]
            isOneToOne: false
            referencedRelation: "transaction_line"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_done_by_line_fkey"
            columns: ["household_id", "done_by_line"]
            isOneToOne: false
            referencedRelation: "v_asset_pending_line"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_done_by_line_fkey"
            columns: ["household_id", "done_by_line"]
            isOneToOne: false
            referencedRelation: "v_line_route"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_done_by_line_fkey"
            columns: ["household_id", "done_by_line"]
            isOneToOne: false
            referencedRelation: "v_spend_line"
            referencedColumns: ["household_id", "line_id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "shopping_list_item_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "shopping_list_item_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "unit"
            referencedColumns: ["id"]
          },
        ]
      }
      v_sms_balance_check: {
        Row: {
          account_id: string | null
          bank_reported: number | null
          gedara_value: number | null
          household_id: string | null
          is_set_up: boolean | null
          reported_at: string | null
          sms_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "account_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_spend_by_category_month: {
        Row: {
          category_id: string | null
          household_id: string | null
          lines: number | null
          month: string | null
          spent: number | null
          top_category_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transaction_line_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "transaction_line_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_spend_line: {
        Row: {
          account_id: string | null
          account_kind: string | null
          account_name: string | null
          amount: number | null
          category_id: string | null
          category_name: string | null
          destiny: string | null
          hour: number | null
          household_id: string | null
          line_id: string | null
          line_no: number | null
          merchant_id: string | null
          merchant_name: string | null
          month: string | null
          occurred_on: string | null
          payee_text: string | null
          price_per_base: number | null
          product_id: string | null
          product_name: string | null
          qty: number | null
          raw_name: string | null
          recurring_id: string | null
          top_category_id: string | null
          top_category_name: string | null
          transaction_id: string | null
          type: string | null
          unit_text: string | null
          weekday: number | null
        }
        Relationships: [
          {
            foreignKeyName: "transaction_line_household_id_category_id_fkey"
            columns: ["household_id", "category_id"]
            isOneToOne: false
            referencedRelation: "category"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "transaction_line_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_line_household_id_transaction_id_fkey"
            columns: ["household_id", "transaction_id"]
            isOneToOne: false
            referencedRelation: "money_transaction"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "transaction_line_product_fk"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "transaction_line_product_fk"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "transaction_line_product_fk"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
        ]
      }
      v_stock: {
        Row: {
          any_opened: boolean | null
          household_id: string | null
          location_id: string | null
          lots: number | null
          next_due: string | null
          product_id: string | null
          qty: number | null
          value: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_lot_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "stock_lot_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
        ]
      }
      v_stock_flow_month: {
        Row: {
          category_id: string | null
          flow: string | null
          household_id: string | null
          month: string | null
          movements: number | null
          product_id: string | null
          product_name: string | null
          qty: number | null
          top_category_id: string | null
          unit_code: string | null
          value: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_movement_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
        ]
      }
      v_stock_journal: {
        Row: {
          actor: string | null
          actor_name: string | null
          correlation_id: string | null
          created_at: string | null
          delta: number | null
          household_id: string | null
          id: string | null
          location_id: string | null
          location_path: string | null
          lot_id: string | null
          meta: Json | null
          note: string | null
          product_id: string | null
          product_name: string | null
          reason: string | null
          reverses_id: string | null
          seq: number | null
          undone: boolean | null
          unit_code: string | null
          unit_cost: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_movement_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "location"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_location_id_fkey"
            columns: ["household_id", "location_id"]
            isOneToOne: false
            referencedRelation: "v_location_contents"
            referencedColumns: ["household_id", "location_id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_lot_id_fkey"
            columns: ["household_id", "lot_id"]
            isOneToOne: false
            referencedRelation: "stock_lot"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_stock"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_product_id_fkey"
            columns: ["household_id", "product_id"]
            isOneToOne: false
            referencedRelation: "v_product_velocity"
            referencedColumns: ["household_id", "product_id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_reverses_id_fkey"
            columns: ["household_id", "reverses_id"]
            isOneToOne: false
            referencedRelation: "stock_movement"
            referencedColumns: ["household_id", "id"]
          },
          {
            foreignKeyName: "stock_movement_household_id_reverses_id_fkey"
            columns: ["household_id", "reverses_id"]
            isOneToOne: false
            referencedRelation: "v_stock_journal"
            referencedColumns: ["household_id", "id"]
          },
        ]
      }
      v_storage_usage: {
        Row: {
          bytes: number | null
          entity_type: string | null
          files: number | null
          household_id: string | null
          kind: string | null
          provider: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attachment_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
      v_utility_usage: {
        Row: {
          amount: number | null
          household_id: string | null
          meter_value: number | null
          occurred_on: string | null
          per_unit: number | null
          period: string | null
          reading_id: string | null
          recurring_id: string | null
          rule_name: string | null
          transaction_id: string | null
          units: number | null
          usage_unit: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recurring_rule_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "household"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      accept_invites_for: {
        Args: { p_email: string; p_user_id: string }
        Returns: number
      }
      accept_pending_invites: { Args: never; Returns: number }
      ask_balances: {
        Args: { p_about?: string; p_household: string }
        Returns: Json
      }
      ask_budget: {
        Args: { p_household: string; p_month?: string }
        Returns: Json
      }
      ask_due: {
        Args: { p_from?: string; p_household: string; p_to?: string }
        Returns: Json
      }
      ask_find: {
        Args: { p_about: string; p_household: string }
        Returns: Json
      }
      ask_instalments: {
        Args: { p_about?: string; p_household: string }
        Returns: Json
      }
      ask_pantry: {
        Args: { p_household: string; p_view: string; p_within_days?: number }
        Returns: Json
      }
      ask_spend: {
        Args: {
          p_about?: string
          p_from?: string
          p_group?: string
          p_household: string
          p_id?: string
          p_kind?: string
          p_to?: string
        }
        Returns: Json
      }
      ask_transactions: {
        Args: {
          p_about?: string
          p_from?: string
          p_household: string
          p_id?: string
          p_kind?: string
          p_limit?: number
          p_to?: string
        }
        Returns: Json
      }
      ask_warranty: {
        Args: { p_household: string; p_within_days?: number }
        Returns: Json
      }
      attention_feed: {
        Args: { p_household: string }
        Returns: {
          amount: number
          days_left: number
          due_on: string
          entity_id: string
          entity_type: string
          extra: Json
          item_key: string
          kind: string
          qty: number
          severity: string
          title: string
          unit: string
        }[]
      }
      attention_push_status: { Args: { p_household: string }; Returns: Json }
      budget_month: {
        Args: { p_household: string; p_month: string }
        Returns: {
          budget: number
          budget_from: string
          category_id: string
          lines: number
          name: string
          spent: number
        }[]
      }
      insights_spend: {
        Args: { p: Json; p_household: string }
        Returns: {
          amount: number
          bills: number
          first_on: string
          key: string
          label: string
          last_on: string
          lines: number
        }[]
      }
      rpc_ask_begin: {
        Args: { p_household: string; p_request: string }
        Returns: Json
      }
      rpc_ask_record: {
        Args: {
          p_calls: Json
          p_household: string
          p_nonce: string
          p_request: string
        }
        Returns: Json
      }
      rpc_ask_settings_save: {
        Args: { p: Json; p_household: string }
        Returns: Json
      }
      rpc_ask_status: { Args: { p_household: string }; Returns: Json }
      rpc_asset_sell: { Args: { p: Json }; Returns: Json }
      rpc_asset_split: { Args: { p_asset: string }; Returns: string[] }
      rpc_asset_unsell: { Args: { p_asset: string }; Returns: undefined }
      rpc_backup_request: { Args: { p_household: string }; Returns: boolean }
      rpc_backup_setting: {
        Args: { p_enabled: boolean; p_household: string }
        Returns: undefined
      }
      rpc_bin_add_settle: { Args: { p_transaction: string }; Returns: Json }
      rpc_bin_scan_resolve: {
        Args: { p_choice: string; p_scan: string }
        Returns: Json
      }
      rpc_bin_scan_undo: { Args: { p_scan: string }; Returns: Json }
      rpc_consume: { Args: { p: Json }; Returns: Json }
      rpc_container_setup: {
        Args: { p_location: string; p_on?: boolean }
        Returns: string
      }
      rpc_delete_maintenance_log: {
        Args: { p_delete_expense?: boolean; p_id: string }
        Returns: undefined
      }
      rpc_delete_transaction: {
        Args: { p_id: string; p_keep_stock?: boolean }
        Returns: undefined
      }
      rpc_device_command: {
        Args: { p_args?: Json; p_command: string; p_device: string }
        Returns: string
      }
      rpc_device_create: {
        Args: { p_household: string; p_kind?: string; p_name: string }
        Returns: Json
      }
      rpc_device_firmware_add: {
        Args: { p: Json; p_household: string }
        Returns: string
      }
      rpc_device_pair: {
        Args: {
          p_code: string
          p_household: string
          p_kind?: string
          p_name: string
        }
        Returns: Json
      }
      rpc_device_revoke: { Args: { p_id: string }; Returns: undefined }
      rpc_device_update: { Args: { p: Json; p_id: string }; Returns: Json }
      rpc_device_watch: {
        Args: { p_id: string; p_minutes?: number }
        Returns: string
      }
      rpc_export_done: {
        Args: {
          p_bytes: number
          p_counts: Json
          p_household: string
          p_with_files: boolean
        }
        Returns: string
      }
      rpc_home_alert_pref_set: {
        Args: { p: Json; p_household: string }
        Returns: Json
      }
      rpc_home_command: {
        Args: { p_action: string; p_args?: Json; p_entity: string }
        Returns: string
      }
      rpc_home_entity_set: { Args: { p: Json; p_id: string }; Returns: Json }
      rpc_home_pair_poll: { Args: { p_token_hash: string }; Returns: Json }
      rpc_home_pair_start: {
        Args: {
          p_agent?: string
          p_hint: string
          p_source?: string
          p_token_hash: string
        }
        Returns: Json
      }
      rpc_home_pending: { Args: { p_token_hash: string }; Returns: Json }
      rpc_home_sync: { Args: { p: Json; p_token_hash: string }; Returns: Json }
      rpc_home_wait: {
        Args: { p_ms: number; p_token_hash: string }
        Returns: boolean
      }
      rpc_import_bills: {
        Args: { p_bills: Json; p_household: string }
        Returns: Json
      }
      rpc_inventory: { Args: { p: Json }; Returns: Json }
      rpc_label_printed: { Args: { p_sheet: string }; Returns: undefined }
      rpc_label_sheets: {
        Args: {
          p_count: number
          p_format: string
          p_household: string
          p_slots: number
        }
        Returns: Json
      }
      rpc_line_category: {
        Args: { p_category: string; p_line: string }
        Returns: undefined
      }
      rpc_line_link_product: {
        Args: { p_destiny?: string; p_line: string; p_product: string }
        Returns: undefined
      }
      rpc_log_maintenance: { Args: { p: Json }; Returns: Json }
      rpc_lot_code: { Args: { p_lot: string }; Returns: string }
      rpc_match_autobook: {
        Args: { p_household: string; p_items: Json; p_run: string }
        Returns: Json
      }
      rpc_match_autobook_seen: { Args: { p_ids: string[] }; Returns: number }
      rpc_match_autobook_undo: { Args: { p_id: string }; Returns: undefined }
      rpc_match_bundle: {
        Args: { p_household: string; p_mode?: string; p_run: string }
        Returns: Json
      }
      rpc_match_cron_begin: { Args: { p_token: string }; Returns: Json }
      rpc_match_decide: {
        Args: { p_correction?: Json; p_ids: string[]; p_status: string }
        Returns: number
      }
      rpc_match_request: {
        Args: { p_household: string; p_trigger: string }
        Returns: string
      }
      rpc_match_save: {
        Args: { p: Json; p_household: string; p_run: string }
        Returns: Json
      }
      rpc_match_settings_save: {
        Args: { p: Json; p_household: string }
        Returns: undefined
      }
      rpc_media_command: {
        Args: { p_args?: Json; p_command: string; p_device: string }
        Returns: string
      }
      rpc_media_pair_poll: { Args: { p_token_hash: string }; Returns: Json }
      rpc_media_pair_start: {
        Args: {
          p_agent?: string
          p_hint: string
          p_source?: string
          p_token_hash: string
        }
        Returns: Json
      }
      rpc_media_pending: { Args: { p_token_hash: string }; Returns: Json }
      rpc_media_playlist_set: {
        Args: { p_playlist: string; p_track_ids: string[] }
        Returns: number
      }
      rpc_media_sync: { Args: { p: Json; p_token_hash: string }; Returns: Json }
      rpc_media_track_delete: { Args: { p_ids: string[] }; Returns: number }
      rpc_media_track_update: {
        Args: { p: Json; p_id: string }
        Returns: undefined
      }
      rpc_media_trash_done: {
        Args: { p_paths: string[]; p_token_hash: string }
        Returns: number
      }
      rpc_media_upload_abort: { Args: { p_id: string }; Returns: undefined }
      rpc_media_upload_begin: {
        Args: { p: Json; p_device: string }
        Returns: Json
      }
      rpc_media_upload_done: { Args: { p_id: string }; Returns: Json }
      rpc_media_wait: {
        Args: { p_ms: number; p_token_hash: string }
        Returns: boolean
      }
      rpc_memory_learn: {
        Args: { p_household: string; p_items: Json }
        Returns: number
      }
      rpc_move: {
        Args: {
          p_client_at?: string
          p_expect?: Json
          p_force?: boolean
          p_id: string
          p_kind: string
          p_op_id: string
          p_to: string
        }
        Returns: Json
      }
      rpc_move_transactions: {
        Args: { p_account: string; p_ids: string[] }
        Returns: number
      }
      rpc_nfc_tag_link: {
        Args: { p_location: string; p_move?: boolean; p_uid: string }
        Returns: Json
      }
      rpc_nfc_tag_unlink: { Args: { p_id: string }; Returns: undefined }
      rpc_open: { Args: { p: Json }; Returns: Json }
      rpc_payee_category_save: {
        Args: { p_category: string; p_household: string; p_payee: string }
        Returns: undefined
      }
      rpc_product_merge: {
        Args: { p_source: string; p_target: string }
        Returns: Json
      }
      rpc_product_to_thing: { Args: { p_product: string }; Returns: string }
      rpc_purchase: { Args: { p: Json }; Returns: Json }
      rpc_push_digest: { Args: { p_token: string }; Returns: Json }
      rpc_push_result: {
        Args: { p_results: Json; p_run: string; p_token: string }
        Returns: undefined
      }
      rpc_push_subscribe: { Args: { p: Json }; Returns: string }
      rpc_quick_setup: { Args: { p_household: string }; Returns: Json }
      rpc_quick_spend: {
        Args: { p_household: string; p_ops: Json }
        Returns: Json
      }
      rpc_quick_state: { Args: { p_household: string }; Returns: Json }
      rpc_recurring_link: {
        Args: {
          p_period?: string
          p_rule: string
          p_transaction: string
          p_units?: number
        }
        Returns: string
      }
      rpc_recurring_pay: { Args: { p: Json }; Returns: Json }
      rpc_recurring_unlink: {
        Args: { p_transaction: string }
        Returns: undefined
      }
      rpc_route_lines: {
        Args: { p_routes: Json; p_tick?: Json; p_transaction: string }
        Returns: Json
      }
      rpc_save_transaction: { Args: { p: Json }; Returns: Json }
      rpc_scale_decide: {
        Args: { p_choice: string; p_reading: string }
        Returns: Json
      }
      rpc_scale_log: {
        Args: {
          p_boot: number
          p_lines: Json
          p_token_hash: string
          p_up: number
        }
        Returns: number
      }
      rpc_scale_sync: { Args: { p: Json; p_token_hash: string }; Returns: Json }
      rpc_scan_file_asset: {
        Args: { p_asset: string; p_file: string }
        Returns: undefined
      }
      rpc_scan_file_done: {
        Args: { p_done?: boolean; p_file: string }
        Returns: undefined
      }
      rpc_scan_file_ignore: {
        Args: { p_file: string; p_ignored: boolean }
        Returns: undefined
      }
      rpc_scan_files_upsert: {
        Args: { p_error?: string; p_files: Json; p_household: string }
        Returns: number
      }
      rpc_scan_sync_begin: {
        Args: { p_force?: boolean; p_household: string }
        Returns: Json
      }
      rpc_scanner_create: {
        Args: { p_household: string; p_name: string }
        Returns: Json
      }
      rpc_scanner_pause: { Args: { p_id: string }; Returns: undefined }
      rpc_scanner_resume: {
        Args: { p_held?: string; p_id: string }
        Returns: Json
      }
      rpc_scanner_sync: {
        Args: { p: Json; p_token_hash: string }
        Returns: Json
      }
      rpc_scanner_undo_since: {
        Args: { p_id: string; p_since: string }
        Returns: Json
      }
      rpc_set_lot_due: { Args: { p: Json }; Returns: Json }
      rpc_set_valuable: {
        Args: {
          p_household: string
          p_id: string
          p_kind: string
          p_on: boolean
        }
        Returns: Json
      }
      rpc_shopping_sync: { Args: { p_household: string }; Returns: Json }
      rpc_shopping_tick: {
        Args: { p_at?: string; p_done: boolean; p_item: string }
        Returns: string
      }
      rpc_sms_device_create: {
        Args: { p_household: string; p_name: string }
        Returns: Json
      }
      rpc_sms_device_revoke: { Args: { p_id: string }; Returns: undefined }
      rpc_sms_drop_duplicate: { Args: { p: Json }; Returns: Json }
      rpc_sms_ignore: {
        Args: { p_ids: string[]; p_ignored: boolean }
        Returns: number
      }
      rpc_sms_import: {
        Args: { p_household: string; p_messages: Json }
        Returns: Json
      }
      rpc_sms_ingest_device: {
        Args: {
          p_dropped?: number
          p_messages: Json
          p_rejected_sender?: string
          p_token_hash: string
        }
        Returns: Json
      }
      rpc_sms_link: {
        Args: { p_sms_ids: string[]; p_transaction: string }
        Returns: Json
      }
      rpc_sms_post: { Args: { p: Json; p_sms_ids: string[] }; Returns: Json }
      rpc_sms_rebook: { Args: { p: Json }; Returns: Json }
      rpc_sms_relink: { Args: { p: Json }; Returns: Json }
      rpc_sms_reparse: {
        Args: { p_household: string; p_rows: Json }
        Returns: Json
      }
      rpc_sms_unlink: { Args: { p_ids: string[] }; Returns: number }
      rpc_stock_op: {
        Args: {
          p: Json
          p_action: string
          p_client_at?: string
          p_op_id: string
        }
        Returns: Json
      }
      rpc_tag_assign: {
        Args: { p_code: string; p_id: string; p_kind: string }
        Returns: Json
      }
      rpc_tag_detach: {
        Args: { p_code: string; p_expect_id: string }
        Returns: undefined
      }
      rpc_tag_retire: { Args: { p_code: string }; Returns: undefined }
      rpc_transfer: { Args: { p: Json }; Returns: Json }
      rpc_undo: { Args: { p_correlation: string }; Returns: Json }
      rpc_weigh: {
        Args: { p_location: string; p_net_g: number; p_op_id: string }
        Returns: Json
      }
      safe_uuid: { Args: { p: string }; Returns: string }
      schema_version: { Args: never; Returns: number }
      search_all: {
        Args: { p_household: string; p_limit?: number; p_q: string }
        Returns: {
          amount: number
          id: string
          occurred_on: string
          ref_id: string
          score: number
          subtitle: string
          title: string
          type: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
