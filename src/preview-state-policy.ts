import { AlchemyContext } from "alchemy/AlchemyContext";
import { ConfigProvider, Effect, Layer } from "effect";

/** Requires an operator to prepare shared state before a trusted preview runs. */
export const requireProvisionedPreviewState = Layer.merge(
  Layer.effect(
    AlchemyContext,
    AlchemyContext.pipe(
      Effect.map((context) => ({
        ...context,
        updateStateStore: false,
      }))
    )
  ),
  ConfigProvider.layerAdd(ConfigProvider.fromUnknown({ CI: "true" }), {
    asPrimary: true,
  })
);
