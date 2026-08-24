import { getImageProps } from "next/image";
import { Nav } from "@/components/navigation/Nav";
import { HeroText } from "./HeroText";
import s from "./Hero.module.css";

/* Art direction between two SEPARATELY COMPOSED files (§6, §40).
 * HERO-01 is 16:9, HERO-01-M is 4:5 — they are different photographs, not
 * one image at two sizes. next/image's default responsive behaviour would
 * quietly reduce this to a single composition scaled down, so getImageProps
 * builds a real <picture> with a media switch instead. */
export function Hero() {
  const common = { alt: "", sizes: "100vw", priority: true, quality: 82 };

  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    ...common,
    src: "/assets/topnomad_hero_image.png",
    width: 1088,
    height: 608,
  });

  const {
    props: { srcSet: mobileSrcSet, ...rest },
  } = getImageProps({
    ...common,
    src: "/assets/topnomad_hero_image_mobile.png",
    width: 1122,
    height: 1402,
  });

  return (
    <>
      <section className={s.hero} id="top">
        {/* Stage F, the optical settle, is a CSS animation on this element —
            so the hero needs no client component to carry the photograph. */}
        <div className={s.shot}>
          <picture>
            <source media="(max-width: 760px)" srcSet={mobileSrcSet} />
            <source media="(min-width: 761px)" srcSet={desktopSrcSet} />
            <img
              {...rest}
              alt="A traveller looking out of an aircraft window at a turquoise lagoon and coastline below."
            />
          </picture>
        </div>

        <div className={s.scrimT} aria-hidden="true" />
        <div className={s.scrimB} aria-hidden="true" />

        <Nav />
        <HeroText />
      </section>
    </>
  );
}

export { s as heroStyles };
