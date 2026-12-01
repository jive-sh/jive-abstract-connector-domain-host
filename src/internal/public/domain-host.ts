import { v } from "convex/values";
import { defineProvider, defineResourceType, segmentedId, type ProviderComponentApi } from "jive-abstract-connector";

const ZONE = /^(?=.{1,253}$)[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)+$/;
const zoneId = segmentedId({ parts: [{ name: "zone", allowed: ZONE }], ignoresCase: true, reach: "zone" });
const recordId = segmentedId({ parts: [{ name: "zone", allowed: ZONE }, { name: "record", allowed: /^[A-Za-z0-9_-]+$/ }], ignoresCase: false, reach: "zone" });

const recordFields = { name: v.string(), type: v.string(), value: v.string() };

/** A zone's name is its id; a record's is "<zone>/<record id on the host>". */

/** A domain host: the zones it holds and the records in each. */
export const domainHost = defineProvider({
  kind: "domain-host",
  resourceTypes: {
    zone: defineResourceType({
      module: "zones",
      spec: v.object({ name: v.string() }),
      resource: v.object({ id: v.string(), name: v.string(), nameServers: v.array(v.string()) }),
      changes: v.object({}),
      parent: v.object({}),
      id: zoneId,
      createdIn: { id: zoneId, read: ({ name }) => zoneId.ofParts({ zone: name }), write: (spec, { parts }) => ({ ...spec, name: parts["zone"]! }) },
      listedIn: { id: null, read: () => "everything", write: (parent) => parent },
      idAfter: () => "unchanged",
      permissions: ["read", "write"],
      requires: { create: "write", get: "read", list: "read", update: "write", remove: "write" },
      operations: {},
    }),
    record: defineResourceType({
      module: "records",
      spec: v.object({ zone: v.string(), ...recordFields, ttlSeconds: v.optional(v.number()) }),
      resource: v.object({ id: v.string(), zone: v.string(), ...recordFields, ttlSeconds: v.union(v.number(), v.null()) }),
      changes: v.object({ value: v.optional(v.string()), ttlSeconds: v.optional(v.number()) }),
      parent: v.object({ zone: v.string() }),
      // A record has no id before it exists, so creating one is decided on its zone.
      id: recordId,
      createdIn: { id: zoneId, read: ({ zone }) => zoneId.parse(zone), write: (spec, { parts }) => ({ ...spec, zone: parts["zone"]! }) },
      listedIn: { id: zoneId, read: ({ zone }) => zoneId.parse(zone), write: (parent, { parts }) => ({ ...parent, zone: parts["zone"]! }) },
      idAfter: () => "unchanged",
      permissions: ["read", "write"],
      requires: { create: "write", get: "read", list: "read", update: "write", remove: "write" },
      operations: {},
    }),
  },
});

/** The functions a domain host connector exposes, as the build checks them. */
export type DomainHostComponentApi<Name extends string | undefined = string | undefined> = ProviderComponentApi<typeof domainHost, Name>;
