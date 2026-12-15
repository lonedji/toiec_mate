"use client";

import { Capacitor } from "@capacitor/core";
import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Android 앱 안이면 true. 서버 렌더링과 hydration 동안에는 false입니다. */
export const useIsNative = () =>
  useSyncExternalStore(
    noop,
    () => Capacitor.isNativePlatform(),
    () => false
  );
