import { EvalError, type EvalValue } from "./eval-core.ts"
import { opSymbol, unaryTable, binaryTable } from "./op-tables.ts"
import type { Expr } from "./parser-core.ts"

const evalExpr = (expr: Expr): EvalValue => {
	switch (expr.kind) {
		case "Literal": return [expr.valKind, expr.value]
		case "Group": return evalExpr(expr.expr)
		case "UnaryOp": {
			const operand = evalExpr(expr.expr)
			const fn = unaryTable[`${expr.op} ${operand[0]}`]
			if (!fn) throw new EvalError(
				`Cannot apply unary "${opSymbol[expr.op]}" to ${operand[0]}`,
				expr.span,
			)
			return fn(operand[1], expr.span)
		}
		case "BinaryOp": {
			const left = evalExpr(expr.left)
			const right = evalExpr(expr.right)
			const fn = binaryTable[`${expr.op} ${left[0]} ${right[0]}`]
			if (!fn) throw new EvalError(
				`Cannot apply "${opSymbol[expr.op]}" to ${left[0]} and ${right[0]}`,
				expr.span,
			)
			return fn(left[1], right[1], expr.span)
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
