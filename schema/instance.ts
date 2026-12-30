
import {
  pgTable,
  uuid,
  varchar,
  jsonb,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const instances = pgTable(
  "instances",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    instanceId: varchar("instance_id", { length: 100 })
      .notNull()
      .unique(),

    name: varchar("name", { length: 255 }).notNull(),

    amiId: varchar("ami_id", { length: 100 }).notNull(),

    instanceType: varchar("instance_type", { length: 50 })
      .notNull(),

    vpcId: varchar("vpc_id", { length: 100 }).notNull(),

    subnetId: varchar("subnet_id", { length: 100 }).notNull(),

    state: varchar("state", { length: 30 })
      .notNull()
      .default("pending"),

    keyPairName: varchar("key_pair_name", { length: 255 }),

    eniId: varchar("eni_id", { length: 100 }),

    privateIp: varchar("private_ip", { length: 45 }),

    publicIp: varchar("public_ip", { length: 45 }),

    tags: jsonb("tags")
      .$type<Record<string, string>>()
      .notNull()
      .default({}),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("instances_instance_id_idx").on(table.instanceId),
    index("instances_vpc_id_idx").on(table.vpcId),
    index("instances_subnet_id_idx").on(table.subnetId),
    index("instances_state_idx").on(table.state),
  ]
);

export type Instance = typeof instances.$inferSelect;
export type NewInstance = typeof instances.$inferInsert;
