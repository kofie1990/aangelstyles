export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      admin_notifications: {
        Row: {
          id: string
          type: 'new_booking' | 'payment_submitted' | 'booking_cancelled'
          title: string
          message: string
          booking_id: string | null
          read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          type: 'new_booking' | 'payment_submitted' | 'booking_cancelled'
          title: string
          message: string
          booking_id?: string | null
          read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          type?: 'new_booking' | 'payment_submitted' | 'booking_cancelled'
          title?: string
          message?: string
          booking_id?: string | null
          read?: boolean
          created_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          client_name: string
          email: string
          phone: string
          service_id: string | null
          service_name: string
          stylist_id: string | null
          stylist_name: string
          appointment_date: string
          appointment_time: string
          duration: string | null
          price: number | null
          status: 'pending_payment' | 'payment_submitted' | 'payment_approved' | 'payment_rejected' | 'confirmed' | 'cancelled' | 'completed' | 'no_show'
          client_notes: string | null
          admin_notes: string | null
          deposit_required: number
          payment_proof_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_name: string
          email: string
          phone: string
          service_id?: string | null
          service_name: string
          stylist_id?: string | null
          stylist_name: string
          appointment_date: string
          appointment_time: string
          duration?: string | null
          price?: number | null
          status?: 'pending_payment' | 'payment_submitted' | 'payment_approved' | 'payment_rejected' | 'confirmed' | 'cancelled' | 'completed' | 'no_show'
          client_notes?: string | null
          admin_notes?: string | null
          deposit_required?: number
          payment_proof_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_name?: string
          email?: string
          phone?: string
          service_id?: string | null
          service_name?: string
          stylist_id?: string | null
          stylist_name?: string
          appointment_date?: string
          appointment_time?: string
          duration?: string | null
          price?: number | null
          status?: 'pending_payment' | 'payment_submitted' | 'payment_approved' | 'payment_rejected' | 'confirmed' | 'cancelled' | 'completed' | 'no_show'
          client_notes?: string | null
          admin_notes?: string | null
          deposit_required?: number
          payment_proof_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      payment_proofs: {
        Row: {
          id: string
          payment_method: 'momo' | 'bank_transfer' | 'cash'
          transaction_ref: string
          amount: number
          file_url: string | null
          file_name: string | null
          notes: string | null
          uploaded_at: string
        }
        Insert: {
          id?: string
          payment_method: 'momo' | 'bank_transfer' | 'cash'
          transaction_ref: string
          amount: number
          file_url?: string | null
          file_name?: string | null
          notes?: string | null
          uploaded_at?: string
        }
        Update: {
          id?: string
          payment_method?: 'momo' | 'bank_transfer' | 'cash'
          transaction_ref?: string
          amount?: number
          file_url?: string | null
          file_name?: string | null
          notes?: string | null
          uploaded_at?: string
        }
      }
      services: {
        Row: {
          id: string
          name: string
          duration: string
          price: number
          description: string | null
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          duration: string
          price: number
          description?: string | null
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          duration?: string
          price?: number
          description?: string | null
          active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      stylists: {
        Row: {
          id: string
          name: string
          display_name: string
          email: string | null
          phone: string | null
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          display_name: string
          email?: string | null
          phone?: string | null
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          display_name?: string
          email?: string | null
          phone?: string | null
          active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      booking_status: 'pending_payment' | 'payment_submitted' | 'payment_approved' | 'payment_rejected' | 'confirmed' | 'cancelled' | 'completed' | 'no_show'
      notification_type: 'new_booking' | 'payment_submitted' | 'booking_cancelled'
      payment_method: 'momo' | 'bank_transfer' | 'cash'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}