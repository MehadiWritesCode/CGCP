export interface Division {
  id: string;
  name: string;
  bn_name: string;
}

export interface District {
  id: string;
  division_id: string;
  name: string;
  bn_name: string;
}

export interface Upazila {
  id: string;
  district_id: string;
  name: string;
  bn_name: string;
}

export async function getDivisions(): Promise<Division[]> {
  const res = await fetch("/data/divisions.json");
  return res.json();
}

export async function getDistricts(): Promise<District[]> {
  const res = await fetch("/data/districts.json");
  return res.json();
}

export async function getUpazilas(): Promise<Upazila[]> {
  const res = await fetch("/data/upazilas.json");
  return res.json();
}
