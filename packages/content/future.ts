import data from "./future.json";

/** A fictional research topic of 2027-2100, in the shape of an expansion topic. */
export type FutureTopic = {
  key: string;
  topic: string;
  question: string;
  year: number;
  era: number;
  mode: number;
  requires: number;
  explicit: boolean;
  effort: number;
  probability: number;
  cost: number;
  interest: number;
  review: number;
  competition: number;
  chance: number;
  /** Facility letter; absent in the founding fields. */
  route?: string;
  supporting?: number[];
  /** Record in dossiers.json the topic is drawn from. */
  scenario?: string;
};
/** An invented researcher; nobody in this list exists. */
export type FuturePerson = {
  name: string;
  field: string;
  start: number;
  end: number;
  subject: string;
  collaboration: number;
};
/** First topic index of the future; later indexes are all fiction. */
export const futureStart: number = data.offset;
export const futureTopics = data.entries as FutureTopic[];
export const futurePeople = data.people as FuturePerson[];
