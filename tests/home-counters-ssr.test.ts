import "./helpers/react-global";
import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import { valueProps } from "@/lib/constants";

test("homepage counters render their real values in server HTML", () => {
  const html = renderToString(createElement(WhyChooseUs));
  const counterPattern = /text-primary">(\d[\d,]*)(?:<!-- -->)?<span class="text-secondary">([^<]*)</g;
  const counters = Array.from(html.matchAll(counterPattern), (match) => `${match[1]}${match[2]}`);

  assert.deepEqual(
    counters,
    valueProps.map((prop) => `${prop.number}${prop.suffix}`),
  );
  assert.ok(!counters.some((value) => /^0\D*$/.test(value)), "a counter rendered 0 in SSR");
});
