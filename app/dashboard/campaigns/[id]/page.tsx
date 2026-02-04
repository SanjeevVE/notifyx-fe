import React from 'react';
import { mockCampaigns } from '@/lib/mockData';
import CampaignDetailsClient from './CampaignDetailsClient';

// Generate static paths for all mock campaigns
export async function generateStaticParams() {
  return mockCampaigns.map((campaign) => ({
    id: campaign.id.toString(),
  }));
}

export default function CampaignDetailsPage({ params }: { params: { id: string } }) {
  return <CampaignDetailsClient params={params} />;
}
