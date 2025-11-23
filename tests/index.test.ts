import { describe, it } from "vitest";
import * as E from "effect/Either";
import * as O from "effect/Option";
import { ParseEffect } from "../src";
import * as P from "@parseysharp/parseyscript";

const rightOf =
  <L>() =>
  <R>(x: R): E.Either<R, L> =>
    E.right(x);
const leftOf =
  <R>() =>
  <L>(x: L): E.Either<R, L> =>
    E.left(x);

const parseEither = <L, R>(
  parseLeft: P.Parse<L>,
  parseRight: P.Parse<R>
): P.Parse<E.Either<R, L>> =>
  P.Parse.string()
    .at("kind", [])
    .bind(x =>
      x === "left"
        ? parseLeft.at("left", []).map(leftOf<R>())
        : x === "right"
        ? parseRight.at("right", []).map(rightOf<L>())
        : P.Parse.fail<E.Either<R, L>>("Invalid type").at("kind", [])
    );

describe("greet", () => {
  it("parses things", () => {
    const parser = P.Parse.zip4(
      P.Parse.string().pipe(ParseEffect.optionAt("some", ["nested", "path"])),
      P.Parse.dateTimeOffsetFlex({
        epochIsMilliseconds: true,
      }).at("some", ["other", "path"]),
      P.Parse.bool().at("the", ["flag"]),
      P.Parse.floatFlex().at("the", ["number"])
    ).map(([a, b, c, d]) => ({ a, b, c, d }));

    var objInput = {
      the: {
        number: 23,
        flag: "false",
      },
      some: {
        other: {
          path: "1762912054467",
        },
        nested: {
          path: "hello",
        },
      },
    };

    var result = parser.pipe(
      ParseEffect.parseEither(
        P.Navigator.unknown(),
        P.Maybe.fromNullable(objInput)
      )
    );
    console.log(result);

    const singleParser = parseEither(
      P.Parse.string().filter(s => (s.length < 5 ? ["Too short!"] : [])),
      P.Parse.intFlex().pipe(
        P.Parse.filter(x => (x < 21 ? ["Too low!"] : [])),
        ParseEffect.option,
        P.Parse.map(O.getOrElse(() => 7))
      )
    );
    const seqParser = singleParser.seq();
    const seqInput = [
      {
        kind: "left",
        left: "hello",
      },
      {
        kind: "left",
        left: "clarice",
      },
      {
        kind: "right",
        right: null,
      },
      {
        kind: "left",
        left: "fortytwo",
      },
      {
        kind: "right",
        right: 42,
      },
    ];
    const result2 = seqParser.pipe(
      ParseEffect.parseEither(
        P.Navigator.unknown(),
        P.Maybe.fromNullable(seqInput)
      )
    );
    console.log(result2);
  });
});
