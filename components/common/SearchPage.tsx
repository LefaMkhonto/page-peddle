"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/common/PostCard";
import { getXataClient } from "@/src/xata";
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
import { Button } from "../ui/button";
import Link from "next/link";
import NoResults from "./NoResults";

const xata = getXataClient();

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

  function createCard(record: any) {
    return (
      <PostCard
        key={record.id}
        postId={record.id}
        title={record.name}
        isbn={record.isbn}
        school={record.schoolLabel}
        price={record.price}
        url={record.picture[0].url}
        bookID={record.id}
        userID={props.user}
      />
    );
  }

  useEffect(() => {
    fetchFirstPage();
  }, [Isbn, School]);

  async function fetchFirstPage() {
    try {
      if (Isbn === null || School === null || Isbn === undefined) return;
      const parsedIsbn = parseFloat(Isbn);
      if (isNaN(parsedIsbn)) return;

      const school = await xata.db.Schools.filter({ value: School }).getFirst();

      const firstPage = await xata.db.Book.filter({
        isbn: parsedIsbn,
        school_id: school?.id,
        sold: false,
        delivered: false,
      }).getPaginated({ pagination: { size: 15 } });

      const enrichedRecords = await Promise.all(
        (firstPage.records || []).map(async (record) => {
          if (record.school_id != null) {
            const schoolData = await xata.db.Schools.read(record.school_id);
            return {
              ...record,
              schoolLabel: schoolData?.label || "Unknown School",
            };
          }
        })
      );

      setPage(firstPage);
      setRecords(enrichedRecords || []);
      setIndex(1); // Reset index
      setCursors([]); // Clear cursors
    } catch (error) {
      console.error("Error fetching first page:", error);
    }
  }

  async function nextPage() {
    if (isNavigating || !currentPage?.hasNextPage()) return; // Prevent rapid clicks
    setIsNavigating(true); // Lock navigation
    try {
      const nextPageData = await currentPage.nextPage();
      setPage(nextPageData);
      setRecords(nextPageData.records || []);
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
        const previousCursor = cursors[index - 2]; // Get the previous cursor
        // const previousPageData = await xata.db.Book.getPaginated({
        //   pagination: { size: 15, before: previousCursor },
        // });
        const previousPageData = await currentPage.previousPage();
        setPage(previousPageData);
        setRecords(previousPageData.records || []);
      }
      setIndex((prevIndex) => prevIndex - 1);
    } finally {
      setIsNavigating(false); // Unlock navigation
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center">
      <div className="flex items-center gap-8">
        <Link href={"/"}>
          <Button
            className="bg-gray-50 hover:bg-green-50 "
            size="icon"
            variant="ghost"
          >
            <ChevronLeftCircle className="w-64 h-64" />
          </Button>
        </Link>
        <CustomSearchBar />
      </div>
      {records.length > 0 ? (
        <div>
          <div className="flex justify-between bg-gray-50 w-full p-4">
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

              {currentPage?.hasNextPage() && (
                <PaginationItem>
                  <PaginationLink href="#">{index + 1}</PaginationLink>
                </PaginationItem>
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage?.hasNextPage()) nextPage();
                  }}
                  className={
                    !currentPage?.hasNextPage()
                      ? "opacity-50 pointer-events-none"
                      : ""
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      ) : (
        <NoResults page="search" isbn={Isbn} varsity={School} />
      )}
    </div>
  );
}
