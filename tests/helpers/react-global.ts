import * as React from "react";

// tsx compiles JSX with the classic runtime under this repo's `jsx: preserve`
// tsconfig, so components rendered in Node tests need a global `React`.
(globalThis as { React?: typeof React }).React = React;
