import { expect, test } from "@playwright/test";
import {
  bridgepayEmbedUrl,
  bridgepayPayUrl,
  bridgepayTheme,
  parseBridgepay,
} from "../src/lib/bridgepay";

// Pure logic: no browser needed. The token is made up (22 base64url chars).
const token = "AbCdEfGhIjKlMnOpQrStU_";
const app = "https://app.bridgepay.com.ng";

test.describe("BridgePay embed code", () => {
  test("reads the host and token from what staff paste", () => {
    const snippet = `<iframe src="${app}/pay/${token}/embed" title="Payment progress" width="100%" height="360" style="border:0;max-width:480px" loading="lazy"></iframe>`;
    expect(parseBridgepay(snippet)).toEqual({ origin: app, token });
    expect(parseBridgepay(`${app}/pay/${token}/embed`)).toEqual({
      origin: app,
      token,
    });
    expect(parseBridgepay(`${app}/pay/${token}`)?.token).toBe(token);
    expect(
      parseBridgepay(`https://bridgepay.com.ng/pay/${token}/embed`)?.origin,
    ).toBe("https://bridgepay.com.ng");
    // Styling already on the pasted URL is dropped (the site adds its own).
    expect(
      parseBridgepay(`${app}/pay/${token}/embed?accent=2f6b3a&font=lora`),
    ).toEqual({ origin: app, token });
  });

  test("rejects anything else", () => {
    for (const bad of [
      undefined,
      "",
      "hello",
      `http://app.bridgepay.com.ng/pay/${token}/embed`, // not https
      `https://evil.example/pay/${token}/embed`, // wrong host
      `https://app.bridgepay.com.ng.evil.example/pay/${token}`,
      `https://evil.bridgepay.com.ng/pay/${token}`, // unknown subdomain
      `${app}/pay/short/embed`, // bad token
      `${app}/pay/${token}/embed/../../x`,
      `<iframe src="javascript:alert(1)"></iframe>`,
    ])
      expect(parseBridgepay(bad)).toBeNull();
  });

  test("builds the widget and pay URLs", () => {
    const link = { origin: app, token };
    expect(bridgepayPayUrl(link)).toBe(`${app}/pay/${token}`);
    expect(bridgepayEmbedUrl(link)).toBe(`${app}/pay/${token}/embed`);
    const styled = new URL(bridgepayEmbedUrl(link, bridgepayTheme));
    expect(styled.searchParams.get("accent")).toBe("d02b1a");
    expect(styled.searchParams.get("font")).toBe("manrope");
    expect(styled.searchParams.get("radius")).toBe("0");
  });
});
