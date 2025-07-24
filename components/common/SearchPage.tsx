"use client";

import * as React from "react";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/common/PostCard";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { propagateServerField } from "next/dist/server/lib/render-server";
import CustomSearchBar from "../custom/CustomSearchbar";
import { ChevronLeftCircle } from "lucide-react";
import { SkeletonCard } from "../custom/CustomSkeleton";
import { Button } from "../ui/button";
import Link from "next/link";
import NoResults from "./NoResults";

interface SearchPageProps {
  user: string;
}

export default function SearchPage(props: SearchPageProps) {
  const searchParams = useSearchParams();

  const Isbn = searchParams?.get("isbn");
  const School = searchParams?.get("school");

  const [currentPage, setPage] = useState<any>();
  const [records, setRecords] = useState<any[]>([]);
  const [index, setIndex] = useState(1);
  const [cursors, setCursors] = useState<string[]>([]);
  const [isNavigating, setIsNavigating] = useState(false); // Track if navigation is in progress
  const [isLoading, setIsLoading] = useState(true); // Track loading state
  const [schoolId, setSchoolId] = useState<string>();

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  function createCard(record: any) {
    return (
      <PostCard
        key={record.id}
        postId={record.id}
        title={record.name}
        condition={record.condition}
        school={record.schoolLabel}
        price={record.price}
        url={record.picture[0].url}
        bookID={record.id}
        userID={props.user}
      />
    );
  }

  const fetchFirstPage = useCallback(async () => {
    try {
      if (Isbn === null || School === null || Isbn === undefined) return;
      const parsedIsbn = parseFloat(Isbn);
      if (isNaN(parsedIsbn)) return;

      const schoolRes = await fetch(
        `${baseUrl}/api/database/school/getSchoolByValue?School=${School}`
      );
      const schoolData = await schoolRes.json();
      if (schoolData.success != true) {
        console.error("Error:", schoolData.error);
      }
      const school = schoolData.data;
      setSchoolId(school.id);

      const paginationRes = await fetch(
        `${baseUrl}/api/database/book/getPagination?isbn=${Isbn}&schoolId=${school?.id}`
      );
      const paginationData = await paginationRes.json();
      if (paginationData.success != true) {
        console.error("Error:", paginationData.error);
      }
      const firstPage = paginationData.data;

      const enrichedRecords = await Promise.all(
        (firstPage.records || []).map(async (record: any) => {
          if (record.school_id != null) {
            const schoolRes = await fetch(
              `${baseUrl}/api/database/school/getSchoolById?schoolId=${record.school_id.id}`
            );
            const schoolData = await schoolRes.json();
            if (schoolData.success != true) {
              console.error("Error:", schoolData.error);
            }
            const school = schoolData.data;

            return {
              ...record,
              schoolLabel: school?.label || "Unknown School",
            };
          }
        })
      );

      setPage(firstPage || []);
      setRecords(enrichedRecords || []);
      setIndex(1); // Reset index
      setCursors([]); // Clear cursors
    } catch (error) {
      console.error("Error fetching first page:", error);
    } finally {
      setIsLoading(false);
    }
  }, [Isbn, School, baseUrl]);

  useEffect(() => {
    fetchFirstPage();
  }, [fetchFirstPage]);

  async function nextPage() {
    if (isNavigating || !currentPage?.meta.page.more) return; // Prevent rapid clicks
    setIsNavigating(true); // Lock navigation
    try {
      const paginationRes = await fetch(
        `${baseUrl}/api/database/book/getPagination?isbn=${Isbn}&schoolId=${schoolId}&pageCursor=${
          currentPage.meta.page.cursor
        }&direction=${"next"}`
      );
      const paginationData = await paginationRes.json();
      if (paginationData.success != true) {
        console.error("Error:", paginationData.error);
      }
      const nextPageData = paginationData.data;

      const enrichedRecords = await Promise.all(
        (nextPageData.records || []).map(async (record: any) => {
          if (record.school_id != null) {
            const schoolRes = await fetch(
              `${baseUrl}/api/database/school/getSchoolById?schoolId=${record.school_id.id}`
            );
            const schoolData = await schoolRes.json();
            if (schoolData.success != true) {
              console.error("Error:", schoolData.error);
            }
            const school = schoolData.data;

            return {
              ...record,
              schoolLabel: school?.label || "Unknown School",
            };
          }
        })
      );

      setPage(nextPageData);
      setRecords(enrichedRecords || []);
      setIndex((prevIndex) => prevIndex + 1);
      setCursors((prev) => [...prev, nextPageData.meta.page.cursor]);
    } finally {
      setIsNavigating(false); // Unlock navigation
    }
  }

  async function previousPage() {
    if (isNavigating || index <= 1) return; // Prevent rapid clicks or invalid navigation
    setIsNavigating(true); // Lock navigation
    try {
      if (index === 2) {
        fetchFirstPage(); // Reset to the first page
      } else {
        const paginationRes = await fetch(
          `${baseUrl}/api/database/book/getPagination?isbn=${Isbn}&schoolId=${schoolId}&pageCursor=${
            currentPage.meta.page.cursor
          }&direction=${"previous"}`
        );
        const paginationData = await paginationRes.json();
        if (paginationData.success != true) {
          console.error("Error:", paginationData.error);
        }
        const previousPageData = paginationData.data;

        const enrichedRecords = await Promise.all(
          (previousPageData.records || []).map(async (record: any) => {
            if (record.school_id != null) {
              const schoolRes = await fetch(
                `${baseUrl}/api/database/school/getSchoolById?schoolId=${record.school_id.id}`
              );
              const schoolData = await schoolRes.json();
              if (schoolData.success != true) {
                console.error("Error:", schoolData.error);
              }
              const school = schoolData.data;

              return {
                ...record,
                schoolLabel: school?.label || "Unknown School",
              };
            }
          })
        );

        setPage(previousPageData);
        setRecords(enrichedRecords || []);
      }
      setIndex((prevIndex) => prevIndex - 1);
    } finally {
      setIsNavigating(false); // Unlock navigation
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center">
      <div className="flex items-center justify-center gap-2 sm:gap-4 md: gap:8 max-w-[700px] w-full px-4">
        <Link href={"/"}>
          <div className="flex-shrink-0">
            <ChevronLeftCircle
              className="w-15 h-15"
              strokeWidth={2}
              absoluteStrokeWidth={true}
            />
          </div>
        </Link>
        <CustomSearchBar />
      </div>
      {isLoading === true && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mxlg:grid-cols-5 hxlg:grid-cols-6 m gap-4 bg-white w-full p-4 justify-center">
          {Array.from({ length: 30 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      )}
      {isLoading === false && records.length > 0 && (
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mxlg:grid-cols-5 hxlg:grid-cols-6 m gap-4 bg-white w-full p-4 justify-center">
            {records.map((record: any) => createCard(record))}
          </div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={(e) => {
                    e.preventDefault();
                    if (index !== 1) previousPage();
                  }}
                  className={
                    index === 1 ? "opacity-50 pointer-events-none" : ""
                  }
                />
              </PaginationItem>

              {index > 1 && (
                <PaginationItem>
                  <PaginationLink href="#">{index - 1}</PaginationLink>
                </PaginationItem>
              )}

              <PaginationItem>
                <PaginationLink href="#" isActive>
                  {index}
                </PaginationLink>
              </PaginationItem>

              {currentPage?.meta.page.more && (
                <PaginationItem>
                  <PaginationLink href="#">{index + 1}</PaginationLink>
                </PaginationItem>
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage?.meta.page.more) nextPage();
                  }}
                  className={
                    !currentPage?.meta.page.more
                      ? "opacity-50 pointer-events-none"
                      : ""
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
      {isLoading === false && records.length === 0 && (
        <div className="mx-4">
          <NoResults page="search" isbn={Isbn} varsity={School} />
        </div>
      )}
    </div>
  );
}
