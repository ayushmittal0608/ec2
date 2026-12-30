
import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const amis = pgTable(
  "amis",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    amiId: varchar("ami_id", { length: 100 })
      .notNull()
      .unique(),

    name: varchar("name", { length: 255 }).notNull(),

    description: text("description"),

    ownerId: varchar("owner_id", { length: 100 }),

    architecture: varchar("architecture", { length: 30 })
      .notNull()
      .default("x86_64"),

    platform: varchar("platform", { length: 50 })
      .notNull()
      .default("linux"),

    operatingSystem: varchar("operating_system", {
      length: 100,
    }),

    rootDeviceType: varchar("root_device_type", {
      length: 30,
    }).default("ebs"),

    rootDeviceName: varchar("root_device_name", {
      length: 100,
    }),

    virtualizationType: varchar("virtualization_type", {
      length: 30,
    }).default("hvm"),

    bootMode: varchar("boot_mode", { length: 30 }),

    enaSupport: boolean("ena_support")
      .notNull()
      .default(true),

    isPublic: boolean("is_public")
      .notNull()
      .default(false),

    state: varchar("state", { length: 30 })
      .notNull()
      .default("available"),

    creationDate: timestamp("creation_date", {
      withTimezone: true,
    }),

    deprecationTime: timestamp("deprecation_time", {
      withTimezone: true,
    }),

    imageSizeGib: integer("image_size_gib"),

    region: varchar("region", { length: 30 })
      .notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("amis_region_idx").on(table.region),
    index("amis_state_idx").on(table.state),
    index("amis_platform_idx").on(table.platform),
    index("amis_architecture_idx").on(table.architecture),
  ]
);

export type Ami = typeof amis.$inferSelect;
export type NewAmi = typeof amis.$inferInsert;
