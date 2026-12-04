/// <reference types="vitest/config" />
/// <reference types="vite/client" />

import { mergeConfig } from "vite";
import config from "../../vite.config.ts";

export default mergeConfig(config, {
    resolve: {
        alias: {
            '#': '@olula/ctx',
            '@olula/lib': import.meta.dirname + '/../../packages/contextos/lib/src',
        }
    }
});
