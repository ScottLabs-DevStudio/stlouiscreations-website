import "./helpers/react-global";
import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import { valueProps } from "@/lib/constants";

test("homepage stats strip renders the approved values in server HTML", () => {
  const html = renderToString(createElement(WhyChooseUs));
  const labels = Array.from(html.matchAll(/<dt[^>]*>([^<]*)<\/dt>/g), (match) => match[1]);

  assert.deepEqual(labels, [
    "3D Printing and Engraving",
    "Corporate and Fundraiser Orders",
    "Proof Before Production",
    "St. Louis, MO",
  ]);
  assert.deepEqual(labels, valueProps.map((prop) => prop.label));
});

test("homepage stats strip drops the unconfirmed counters", () => {
  const html = renderToString(createElement(WhyChooseUs));

  for (const removed of ["Fabrication Modes", "24 hr", "Quote Response", "100%", "Custom Direction"]) {
    assert.ok(!html.includes(removed), `stats strip still shows ${removed}`);
  }
});
