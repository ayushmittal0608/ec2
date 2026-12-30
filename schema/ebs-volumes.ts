
import {
  pgTable,
  uuid,
  varchar,
  integer,
  boolean,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { instances } from "./instances";

export const ebsVolumes = pgTable(
  "ebs_volumes",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    volumeId: varchar("volume_id", { length: 100 })
      .notNull()
      .unique(),

    instanceId: varchar("instance_id", { length: 100 })
      .references(() => instances.instanceId, {
        onDelete: "set null",
        onUpdate: "cascade",
      }),

    deviceName: varchar("device_name", { length: 100 }),

    volumeType: varchar("volume_type", { length: 30 })
      .notNull()
      .default("gp3"),

    sizeGib: integer("size_gib").notNull(),

    iops: integer("iops").default(3000),

    throughput: integer("throughput").default(125),

    availabilityZone: varchar("availability_zone", {
      length: 50,
    }).notNull(),

    encrypted: boolean("encrypted")
      .notNull()
      .default(true),

    state: varchar("state", { length: 30 })
      .notNull()
      .default("creating"),

    isRootVolume: boolean("is_root_volume")
      .notNull()
      .default(false),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("ebs_volumes_instance_id_idx").on(table.instanceId),
    index("ebs_volumes_state_idx").on(table.state),
  ]
);

export type EbsVolume = typeof ebsVolumes.$inferSelect;
export type NewEbsVolume = typeof ebsVolumes.$inferInsert;
