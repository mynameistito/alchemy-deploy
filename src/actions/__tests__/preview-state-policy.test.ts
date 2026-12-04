import { expect, test } from "bun:test";

import { AlchemyContext } from "alchemy/AlchemyContext";
import { deployMissing, upgradeOutdated } from "alchemy/State/Provisioning";
import { ConfigProvider, Effect } from "effect";

import { requireProvisionedPreviewState } from "@/preview-state-policy.ts";

const store = {
  backend: "cloudflare",
  configured: false,
  label: "Cloudflare preview state store",
} as const;

const unexpectedWrite = Effect.die("preview attempted to modify shared state");

test.each([
  {
    action: "bootstrap",
    operation: deployMissing(store, unexpectedWrite),
  },
  {
    action: "upgrade",
    operation: upgradeOutdated(
      { ...store, expected: 9, observed: 8 },
      unexpectedWrite
    ),
  },
])("preview approval cannot $action shared state", async ({ operation }) => {
  const error = await Effect.runPromise(
    operation.pipe(
      Effect.provide(requireProvisionedPreviewState),
      Effect.provideService(AlchemyContext, {
        adopt: false,
        dev: false,
        dotAlchemy: ".alchemy",
        updateStateStore: true,
      }),
      Effect.provide(
        ConfigProvider.layer(ConfigProvider.fromUnknown({ CI: "false" }))
      ),
      Effect.flip
    )
  );

  expect(error._tag).toBe("StateStoreError");
});
