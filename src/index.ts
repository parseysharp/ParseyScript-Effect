import type {
  FmtParseError,
  Navigator,
  ParseResult,
} from "@parseysharp/parseyscript";
import { Maybe, Parse } from "@parseysharp/parseyscript";
import { Either, Option } from "effect";

const maybeToOption = <A>(maybe: Maybe<A>): Option.Option<A> =>
  maybe.match({
    onNothing: () => Option.none(),
    onJust: (x: A) => Option.some(x),
  });

const maybeFromOption = <A>(option: Option.Option<A>): Maybe<A> =>
  option.pipe(
    Option.match({
      onNone: () => Maybe.nothing(),
      onSome: (x: A) => Maybe.just(x),
    })
  );

const parseResultToEither = <A, E>(
  result: ParseResult<A, E>
): Either.Either<A, E> =>
  result.match<Either.Either<A, E>>({
    onFailure: (error: E) => Either.left(error),
    onSuccess: (value: A) => Either.right(value),
  });

export const ParseEffect = {
  option: <A>(p: Parse<A>): Parse<Option.Option<A>> =>
    p.maybe().pipe(Parse.map(maybeToOption)),

  optionAt:
    (head: string | number, tail: (string | number)[]) =>
    <A>(p: Parse<A>): Parse<Option.Option<A>> =>
      p.maybeAt(head, tail).pipe(Parse.map(maybeToOption)),

  parseEither:
    <B>(nav: Navigator<B>, x: Option.Option<B>) =>
    <A>(p: Parse<A>): Either.Either<A, FmtParseError[]> =>
      parseResultToEither(p.parse(nav, maybeFromOption(x))),
};
