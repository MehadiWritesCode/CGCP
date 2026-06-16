export type NominatimResult = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
};

export type CGCPReport = {
  id: string;
  title: string;
  sub_category: string | null;
  status: string;
  is_emergency: boolean;
  latitude: number;
  longitude: number;
  address: string | null;
  upvote_count?: number;
};

export type POI = {
  id: number;
  lat: number;
  lng: number;
  name: string;
  type: "hospital" | "police" | "fire";
  phone?: string;
  address?: string;
};

export type Point = { lat: number; lng: number; label: string };

export type SOSResult = {
  hospitals: POI[];
  police: POI[];
  fire: POI[];
};

export type ActiveLayers = {
  hospital: boolean;
  police: boolean;
  fire: boolean;
};
