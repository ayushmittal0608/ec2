
import {
  pgTable,
  uuid,
  varchar,
  text,
  jsonb,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

import { instances } from "./instances";

export interface SecurityGroupRule {
  protocol: string;
  fromPort: number | null;
  toPort: number | null;
  cidr?: string;
  ipv6Cidr?: string;
  sourceSecurityGroupId?: string;
  description?: string;
}

export const securityGroups = pgTable(
  "security_groups",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    securityGroupId: varchar("security_group_id", {
      length: 100,
    })
      .notNull()
      .unique(),

    instanceId: varchar("instance_id", {
      length: 100,
    })
      .notNull()
      .references(() => instances.instanceId, {
        onDelete: "cascade",
        onUpdate: "cascade",
      }),

    name: varchar("name", { length: 255 }).notNull(),

    description: text("description"),

    inboundRules: jsonb("inbound_rules")
      .$type<SecurityGroupRule[]>()
      .notNull()
      .default([]),

    outboundRules: jsonb("outbound_rules")
      .$type<SecurityGroupRule[]>()
      .notNull()
      .default([]),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("security_groups_instance_id_idx").on(table.instanceId),
  ]
);

export type SecurityGroup = typeof securityGroups.$inferSelect;
export type NewSecurityGroup = typeof securityGroups.$inferInsert;
