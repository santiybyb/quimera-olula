/// <reference types="vitest/config" />
/// <reference types="vite/client" />

import { mergeConfig } from "vite";
import config from "../../vite.config.ts";

export default mergeConfig(config, {
    publicDir: '../olula/public',
    resolve: {
        alias: {
            '#': '@olula/ctx',
        }
    },
    test: {
        setupFiles: ["../../setupTests.ts"]
    }
});
