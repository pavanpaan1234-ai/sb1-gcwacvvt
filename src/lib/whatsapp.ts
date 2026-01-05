import { supabase } from './supabase';

const WHATSAPP_API_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;

export interface SendMessageParams {
  to: string;
  type: 'text' | 'template' | 'image' | 'document';
  text?: string;
  template_name?: string;
  template_variables?: string[];
  media_url?: string;
  media_caption?: string;
}

export interface SendMessageResponse {
  success: boolean;
  message_id?: string;
  whatsapp_message_id?: string;
  record_id?: string;
  status?: string;
  error?: string;
}

export interface SubmitTemplateResponse {
  success: boolean;
  template_id?: string;
  status?: string;
  message?: string;
  error?: string;
}

export interface BroadcastCampaignResponse {
  success: boolean;
  campaign_id?: string;
  total_recipients?: number;
  messages_sent?: number;
  messages_failed?: number;
  error?: string;
}

async function getAuthHeaders() {
  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;

  if (!token) {
    throw new Error('Not authenticated');
  }

  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function sendWhatsAppMessage(params: SendMessageParams): Promise<SendMessageResponse> {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${WHATSAPP_API_BASE}/whatsapp-send-message`, {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
    });

    const data = await response.json();
    return data;
  } catch (error: any) {
    console.error('Error sending WhatsApp message:', error);
    return {
      success: false,
      error: error.message || 'Failed to send message',
    };
  }
}

export async function submitTemplate(templateId: string): Promise<SubmitTemplateResponse> {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${WHATSAPP_API_BASE}/whatsapp-submit-template`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ template_id: templateId }),
    });

    const data = await response.json();
    return data;
  } catch (error: any) {
    console.error('Error submitting template:', error);
    return {
      success: false,
      error: error.message || 'Failed to submit template',
    };
  }
}

export async function broadcastCampaign(campaignId: string): Promise<BroadcastCampaignResponse> {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${WHATSAPP_API_BASE}/whatsapp-campaign-broadcast`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ campaign_id: campaignId }),
    });

    const data = await response.json();
    return data;
  } catch (error: any) {
    console.error('Error broadcasting campaign:', error);
    return {
      success: false,
      error: error.message || 'Failed to broadcast campaign',
    };
  }
}

export function getWebhookUrl(): string {
  return `${WHATSAPP_API_BASE}/whatsapp-webhook`;
}
