import { providerAbstract } from "jive-abstract-connector/tools/provider-abstract.ts";
import { runResourceCli } from "jive-abstract-connector/tools/resource-cli/public/cli.ts";
import { version } from "../../package.json";
import { domainHost } from "../internal/public/domain-host";

runResourceCli({ abstract: providerAbstract({ provider: domainHost, exportName: "domainHost", componentApiType: "DomainHostComponentApi" }), version });
