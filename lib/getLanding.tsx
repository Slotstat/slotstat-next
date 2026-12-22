import slotStatClient from "./instance";
import { expirePageSoon } from "./pageLifetime";

export async function getLandingCards(locale: "en" | "es" | "pt") {
  try {
    const res = await slotStatClient(locale).request({
      url: `/api/landing/card`,
      method: "GET",
      headers: {
        "User-Agent": "Vercel-Worker-Client",
      },
    });
    if (res.status != 200) throw new Error("Can't successfully fetch data");
    return res.data;
  } catch (error) {
    console.error("getLandingCards Error:", error);
    await expirePageSoon();
    return false;
  }
}
export async function getLandingOffers(locale: "en" | "es" | "pt") {
  try {
    const res = await slotStatClient(locale).request({
      url: `/api/landing/offer`,
      method: "GET",
      headers: {
        "User-Agent": "Vercel-Worker-Client",
      },
    });
    if (res.status != 200) throw new Error("Can't successfully fetch data");
    return res.data;
  } catch (error) {
    console.error("getLandingOffers Error:", error);
    await expirePageSoon();
    return false;
  }
}
