import { EvalError, MAX_TIME_MS, type EvalValue } from "./eval-core.ts"
import { opSymbol, unaryTable, binaryTable } from "./op-tables.ts"
import type { Expr } from "./parser-core.ts"
import type { Span } from "./tokenizer.ts"

const checked = (result: EvalValue, span: Span): EvalValue => {
	const [kind, value] = result
	if (Number.isNaN(value)) throw new EvalError("Result is undefined", span)
	if (!Number.isFinite(value)) throw new EvalError("Number is too large", span)
	if (kind !== "Number" && Math.abs(value) > MAX_TIME_MS) throw new EvalError(
		kind === "Date" ? "Date is out of range" : `${kind} is too large`,
		span,
	)
	return result
}

const evalExpr = (expr: Expr): EvalValue => {
	switch (expr.kind) {
		case "Literal": return checked([expr.valKind, expr.value], expr.span)
		case "Group": return evalExpr(expr.expr)
		case "UnaryOp": {
			const operand = evalExpr(expr.expr)
			const fn = unaryTable[`${expr.op} ${operand[0]}`]
			if (!fn) throw new EvalError(
				`Cannot apply unary "${opSymbol[expr.op]}" to ${operand[0]}`,
				expr.span,
			)
			return checked(fn(operand[1], expr.span), expr.span)
		}
		case "BinaryOp": {
			const left = evalExpr(expr.left)
			const right = evalExpr(expr.right)
			const fn = binaryTable[`${expr.op} ${left[0]} ${right[0]}`]
			if (!fn) throw new EvalError(
				`Cannot apply "${opSymbol[expr.op]}" to ${left[0]} and ${right[0]}`,
				expr.span,
			)
			return checked(fn(left[1], right[1], expr.span), expr.span)
		}
	}
}

export const evaluate = (expr: Expr): EvalValue | EvalError => {
	try {
		return evalExpr(expr)
	} catch (error) {
		if (error instanceof EvalError) return error
		throw error
	}
}
