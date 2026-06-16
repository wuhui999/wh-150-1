import { Dimensions, ValidationResult, LanternType, MaterialType } from '@/types';
import { LANTERN_TYPES, DIMENSION_RANGES, RATIO_WARNINGS } from '@/constants';

export function validateDimensions(
  dims: Partial<Dimensions>,
  type: LanternType,
  material: MaterialType
): ValidationResult {
  const errors: Record<string, string> = {};

  const required: (keyof Dimensions)[] = [
    'topDiameter',
    'bottomDiameter',
    'height',
    'thickness',
  ];

  required.forEach((key) => {
    const v = dims[key];
    const range = DIMENSION_RANGES[key];
    if (v === undefined || v === null || isNaN(v)) {
      errors[key] = `请输入${range.unit}数值`;
      return;
    }
    if (typeof v !== 'number') {
      errors[key] = '请输入数字';
      return;
    }
    if (v <= 0) {
      errors[key] = `${key === 'thickness' ? '线径/条径' : '尺寸'}必须为正数`;
      return;
    }
    if (v < range.min) {
      errors[key] = `不能小于 ${range.min}${range.unit}`;
      return;
    }
    if (v > range.max) {
      errors[key] = `不能大于 ${range.max}${range.unit}`;
      return;
    }
  });

  if (
    Object.keys(errors).length === 0 &&
    dims.topDiameter !== undefined &&
    dims.bottomDiameter !== undefined &&
    dims.height !== undefined
  ) {
    const avgWidth = (dims.topDiameter + dims.bottomDiameter) / 2;
    const hwRatio = dims.height / avgWidth;
    if (hwRatio < RATIO_WARNINGS.heightToWidthMin) {
      errors.height = `高度/宽度比例过小(${hwRatio.toFixed(2)})，建议在 ${RATIO_WARNINGS.heightToWidthMin}-${RATIO_WARNINGS.heightToWidthMax} 之间`;
    } else if (hwRatio > RATIO_WARNINGS.heightToWidthMax) {
      errors.height = `高度/宽度比例过大(${hwRatio.toFixed(2)})，建议在 ${RATIO_WARNINGS.heightToWidthMin}-${RATIO_WARNINGS.heightToWidthMax} 之间`;
    }

    const tbRatio = dims.topDiameter / dims.bottomDiameter;
    if (tbRatio < RATIO_WARNINGS.topToBottomMin) {
      errors.topDiameter = `上口/下口比例过小(${tbRatio.toFixed(2)})，建议在 ${RATIO_WARNINGS.topToBottomMin}-${RATIO_WARNINGS.topToBottomMax} 之间`;
    } else if (tbRatio > RATIO_WARNINGS.topToBottomMax) {
      errors.topDiameter = `上口/下口比例过大(${tbRatio.toFixed(2)})，建议在 ${RATIO_WARNINGS.topToBottomMin}-${RATIO_WARNINGS.topToBottomMax} 之间`;
    }
  }

  if (!LANTERN_TYPES[type]) {
    errors.type = '请选择笼式类型';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
