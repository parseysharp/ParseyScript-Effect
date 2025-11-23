import type {
  FmtParseError,
  Maybe,
  Navigator,
  ParseResult,
} from "@parseysharp/parseyscript";
import { Parse } from "@parseysharp/parseyscript";
import { Either, Option } from "effect";

const maybeToOption = <A>(maybe: Maybe<A>): Option.Option<A> =>
  maybe.match({
    onNothing: () => Option.none(),
    onJust: (x: A) => Option.some(x),
  });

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
    <B>(nav: Navigator<B>, x: Maybe<B>) =>
    <A>(p: Parse<A>): Either.Either<A, FmtParseError[]> =>
      parseResultToEither(p.parse(nav, x)),
};
