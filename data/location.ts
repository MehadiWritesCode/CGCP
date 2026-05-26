import divisionsData from "./divisions.json";
import districtsData from "./districts.json";
import upazilasData from "./upazilas.json";
import unionsData from "./unions.json";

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

export interface Union {
  id: string;
  upazilla_id: string;
  name: string;
  bn_name: string;
}

export const divisions = divisionsData as Division[];
export const districts = districtsData as District[];
export const upazilas = upazilasData as Upazila[];
export const unions = unionsData as Union[];
