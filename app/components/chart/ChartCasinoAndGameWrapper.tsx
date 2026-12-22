"use client";
import React, { useCallback, useEffect, useState } from "react";
import ChartComponentHeader from "./ChartComponentHeader";
import LiveCards from "../LiveCards";
import ChartComponent from "./ChartComponent";
import BarChartComponent from "./BarChartComponent";
import { useQueryState } from "nuqs";
import { useLocale } from "next-intl";
import getSingleGameClientSide from "@/lib/clientSide/getSingleGameClientSide";
import BonusCards from "./BonusCards";
import LoadingSkeleton from "../LoadingSkeleton";
import MyPortableTextComponent from "../blog/BlogPortableText";
// import Breadcrumbs from "@/app/components/Breadcrumbs";
import ShareButtons from "../ShareButtons";
import { toSlug } from "@/lib/slug";

export default function ChartCasinoAndGameWrapper({
  casinoCards,
  gameCards,
  gameId,
  mainGameObj: initialGame,
  compareGame,
  gamesCardsData,
  casId,
  casinoCardsData,
  casinoBonuses,
}: {
  casinoCards: Card[];
  gameCards: Card[];
  gameId: string;
  mainGameObj: GameData;
  compareGame?: GameData;
  gamesCardsData?: Promise<Card[]>;
  casId: string;
  casinoCardsData: Promise<Card[]>;
  casinoBonuses: any;
}) {
  // Read on the client so the server page stays cacheable (see [gameId]/page.tsx).
  const [activeTabQuery] = useQueryState("ActiveTab");
  const ActiveTab = activeTabQuery || "slot";
  const [compareGameIdQuery, setCompareGameIdQuery] = useQueryState("compareGameId");
  const locale = useLocale();

  // The page itself is cached for a day; fetch the current numbers here.
  const [mainGameObj, setMainGameObj] = useState<GameData>(initialGame);
  useEffect(() => {
    let cancelled = false;
    setMainGameObj(initialGame);
    getSingleGameClientSide(gameId)
      .then((fresh?: GameData) => {
        if (!cancelled && fresh?.gameId) setMainGameObj(fresh);
      })
      .catch(() => {
        // Keep the server-rendered numbers.
      });
    return () => {
      cancelled = true;
    };
  }, [gameId, initialGame]);

  const enrichedGameCards = gameCards.map((card) =>
    card.name === "Provider" && mainGameObj.provider
      ? { ...card, redirectUrl: `/${locale}/providers/${toSlug(mainGameObj.provider)}` }
      : card
  );

  const [screen, setScreen] = useState("slot");
  const [loading, setLoading] = useState(false);
  const [blogArticle, setBlogArticle] = useState<fullBlog | undefined>();
  const [compareGameClient, setCompareGame] = useState<GameData | undefined>(undefined);

  const changeScreen = (GameScreenState: string) => {
    setScreen(GameScreenState);
  };

  const getCompareCasino = useCallback(async () => {
    if (compareGameIdQuery) {
      const compareGameData: Promise<GameData> = getSingleGameClientSide(compareGameIdQuery);
      const compareGame = await compareGameData;
      setCompareGame(compareGame);
    }
  }, [compareGameIdQuery]);

  const getArticleFromSanity = async () => {
    const callServerSideSanity = async (category: string, title: string) => {
      setLoading(true);
      const res = await fetch(
        `/api/blogPost?category=${encodeURIComponent(category)}&title=${encodeURIComponent(title)}`
      );
      const data = await res.json();
      setBlogArticle(data);
    };

    if (screen === "slot") {
      const gameName = mainGameObj.name.trim();
      callServerSideSanity("slots", gameName);
    } else if (screen === "casino") {
      const casinoName = mainGameObj.casinoName;
      callServerSideSanity("casinos", casinoName);
    }
    setLoading(false);
  };

  useEffect(() => {
    getCompareCasino();
  }, [compareGameIdQuery, getCompareCasino]);

  useEffect(() => {
    setScreen(ActiveTab);
  }, [ActiveTab]);

  useEffect(() => {
    setBlogArticle(undefined);
    getArticleFromSanity();
  }, [screen]);

  const checkToRenderBlogArticle = () => {
    if (blogArticle && !loading) {
      return (
        <div className=" mb-18">
          <MyPortableTextComponent content={blogArticle.content} />
        </div>
      );
    } else if (!blogArticle && loading) {
      return <LoadingSkeleton />;
    } else {
      return null;
    }
  };

  return casinoCards && casinoBonuses ? (
    <>
      {/* <Breadcrumbs breadcrumbs={breadcrumbs} /> */}
      {screen === "slot" ? (
        <>
          {/* {mainGameObj && (
            <ChartComponent
              gameId={gameId}
              compareGameId={compareGameIdQuery || undefined}
              mainGame={mainGameObj}
              compareGame={compareGameClient || compareGame}
              isFiat={isFiat || "false"}
            />
          )} */}
          {gamesCardsData && gameCards && (
            <div className="slot_page_card_container_wrapper mt-36 md:mt-64">
              <LiveCards
                cardsData={enrichedGameCards}
                rows={2}
                game={true}
                gamesCardsData={gamesCardsData}
              />
            </div>
          )}
          <BarChartComponent mainGame={mainGameObj} />

          {/* {mainGameObj.additionalInfo && (
            <div className="text-white text-2xl font-bold mb-3 lg:mt-12">
              info
            </div>
          )} */}
          {/* <div className="text-grey1 text-base mb-8 lg:mb-18">
            <div
              dangerouslySetInnerHTML={{
                __html: mainGameObj.additionalInfo,
              }}
            />
          </div> */}
          {checkToRenderBlogArticle()}
        </>
      ) : screen === "casino" ? (
        <div className=" mt-48 md:mt-72">
          {!!casinoCards && casId && (
            <LiveCards
              cardsData={casinoCards}
              rows={2}
              casino={true}
              casinoId={casId}
              casinoCardsData={casinoCardsData}
            />
          )}
          {/* {casino.additionalInfo && (
            <div className="text-white text-2xl font-bold mb-3 lg:mt-12">
              info
            </div>
          )}
          <div className="text-grey1 text-xs md:text-base mb-8 lg:mb-18">
            <div dangerouslySetInnerHTML={{ __html: casino.additionalInfo }} />
          </div> */}
          {checkToRenderBlogArticle()}
        </div>
      ) : (
        <div className="mt-48 md:mt-72">
          <div className="text-white text-2xl font-bold mb-3 lg:mt-12">
            Unlock Exclusive Casino Bonuses and Promotions
          </div>

          <div className="text-grey1 text-xs md:text-base mb-8 lg:mb-12 ">
            Activate bonuses and promotions by clicking either the 'Get Bonus' or 'Read More' button
            on the corresponding card. Explore exclusive rewards and enhance your gaming journey
            now!
            {/* <div dangerouslySetInnerHTML={{ __html: casino.additionalInfo }} /> */}
          </div>
          <BonusCards cardsData={casinoBonuses} />
        </div>
      )}
      <ChartComponentHeader
        changeScreen={changeScreen}
        screen={screen}
        gameObj={mainGameObj}
        ActiveTab={ActiveTab}
      />
    </>
  ) : (
    <div className=" h-80" />
  );
}
