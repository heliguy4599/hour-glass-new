import type { ValueKinds, OpKinds, Span, UnaryOpKinds } from "./tokenizer.ts"
import { EvalError, type EvalValue } from "./eval-core.ts"

type UnaryFn = (a: number, span: Span) => EvalValue

export const unaryTable: Partial<Record<`${UnaryOpKinds} ${ValueKinds}`, UnaryFn>> = {
	"Add Number": (a) => ["Number", a],
	"Sub Number": (a) => ["Number", -a],
	"Add Duration": (a) => ["Duration", a],
	"Sub Duration": (a) => ["Duration", -a],
}

export const unaryMessage = (op: UnaryOpKinds, kind: ValueKinds): string => ({
	Add: `"+" doesn't apply to a ${kind}`,
	Sub: `Can't negate a ${kind}`,
})[op]

type BinaryFn = (a: number, b: number, span: Span) => EvalValue

export const binaryTable: Partial<
	Record<`${OpKinds} ${ValueKinds} ${ValueKinds}`, BinaryFn>
> = {
	"Add Number Number": (a, b) => ["Number", a + b],
	"Add Duration Duration": (a, b) => ["Duration", a + b],
	"Add Duration Date": (a, b) => ["Date", a + b],
	"Add Date Duration": (a, b) => ["Date", a + b],
	"Add Date Time": (a, b) => ["Date", a + b],
	"Add Time Date": (a, b) => ["Date", a + b],
	"Add Time Duration": (a, b) => ["Time", a + b],
	"Add Duration Time": (a, b) => ["Time", a + b],

	"Sub Number Number": (a, b) => ["Number", a - b],
	"Sub Duration Duration": (a, b) => ["Duration", a - b],
	"Sub Date Date": (a, b) => ["Duration", a - b],
	"Sub Date Duration": (a, b) => ["Date", a - b],
	"Sub Time Time": (a, b) => ["Duration", a - b],
	"Sub Time Duration": (a, b) => ["Time", a - b],

	"Mul Number Number": (a, b) => ["Number", a * b],
	"Mul Duration Number": (a, b) => ["Duration", a * b],
	"Mul Number Duration": (a, b) => ["Duration", a * b],

	"Div Number Number": (a, b, span) => {
		if (b === 0) throw new EvalError("Division by zero", span)
		return ["Number", a / b]
	},
	"Div Duration Number": (a, b, span) => {
		if (b === 0) throw new EvalError("Division by zero", span)
		return ["Duration", a / b]
	},
	"Div Duration Duration": (a, b, span) => {
		if (b === 0) throw new EvalError("Division by zero", span)
			return ["Number", a / b]
	}
}

export const binaryMessage = (op: OpKinds, left: ValueKinds, right: ValueKinds): string => ({
	Add: `Can't add a ${left} with a ${right}`,
	Sub: `Can't subtract a ${right} from a ${left}`,
	Mul: `Can't multiply a ${left} by a ${right}`,
	Div: `Can't divide a ${left} by a ${right}`,
})[op]
