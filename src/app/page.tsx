import React from "react";
import { cacheLife } from "next/cache";
import { getPublicBootstrapData } from "@/lib/contentService";
import HomeClient, { type HomeInitialData } from "@/components/HomeClient";

async function getCachedPublicHomeData(): Promise<HomeInitialData> {
  "use cache";
  cacheLife("minutes");
  const data = await getPublicBootstrapData();
  return JSON.parse(JSON.stringify(data)) as HomeInitialData;
}

export default async function HomePage() {
  const initialData = await getCachedPublicHomeData();
  return <HomeClient initialData={initialData} />;
}
