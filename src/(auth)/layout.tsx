"use client";
import { useAuthStore } from "@/store/Auth";
import { useRouter } from "next/router";
import React from "react";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { models } = useAuthStore();
  const router = useRouter();
  React.useEffect(() => {
    if (models) {
      router.push("/");
    }
  }, [models, router]);
  if (models) {
    return null;
  }
  return (
    <div className="">
      <div className="">{children} </div>
    </div>
  );
};

export default Layout;
