import { providerAbstract } from "jive-abstract-connector/tools/provider-abstract.ts";
import { runResourceCli } from "jive-abstract-resource";
import { version } from "../../package.json";
import { domainHost } from "../internal/public/domain-host";

runResourceCli({ abstract: providerAbstract({ provider: domainHost, exportName: "domainHost", componentApiType: "DomainHostComponentApi" }), version });
