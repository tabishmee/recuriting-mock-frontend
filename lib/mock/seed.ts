import { en, en_US, Faker } from "@faker-js/faker";
import { now } from "@/lib/utils/clock";

/** One seeded faker instance so the mock world is identical on every boot. */
export function createSeededFaker(seed: number) {
  const faker = new Faker({ locale: [en_US, en] });
  faker.seed(seed);
  faker.setDefaultRefDate(now());
  return faker;
}

export type SeededFaker = ReturnType<typeof createSeededFaker>;

export const isoDay = (date: Date) => date.toISOString().slice(0, 10);
