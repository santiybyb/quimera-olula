/// <reference types="vitest/config" />
/// <reference types="vite/client" />

import { mergeConfig } from "vite";
import config from "../../vite.config.ts";

export default mergeConfig(config, {
    resolve: {
        alias: {
            '#': '/src',
        }
    },
    test: {
        setupFiles: ["../../setupTests.ts"]
    }
});