import { respuestasGuardarLineaBunch } from "../../comps";

export const state = parent => parent;

export const bunch = parent => ({
  ...parent,
  ...respuestasGuardarLineaBunch(parent),
});
