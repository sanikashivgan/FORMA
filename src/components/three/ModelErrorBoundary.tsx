"use client";

import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  onError: (message: string) => void;
}

/** Catches model download/parse failures and WebGL render errors so the page can show a static fallback. */
export class ModelErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    const message = error instanceof Error ? error.message : "The 3D scene failed to load.";
    this.props.onError(message);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
