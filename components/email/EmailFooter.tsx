import { Section, Row, Column, Img, Text, Link } from "@react-email/components";

export default function EmailFooter() {
  // const baseUrl = process.env.VERCEL_URL
  //   ? `https://${process.env.VERCEL_URL}`
  //   : "https://i.postimg.cc";
  const baseUrl = "https://i.postimg.cc";

  return (
    <Section>
      <Row>
        <Column colSpan={4}>
          {/* {
            // would be great to replace this with a standalone pp logo
          }
          <Img
            alt="React Email logo"
            // height="42"
            // src="https://react.email/static/logo-without-background.png"
            height="28"
            src={"/PPLogo(black).svg"}
          /> */}
          <Text className="my-[8px] text-[12px] font-semibold leading-[24px] text-gray-900">
            PagePeddle
          </Text>
          <Text className="mb-[0px] mt-[4px] text-[12px] leading-[24px] text-gray-500">
            Copyright &copy; 2026 PagePeddle
            <br />
            All Rights Reserved
          </Text>
        </Column>
        <Column align="left" className="table-cell align-bottom">
          {/* <Row className="table-cell h-[44px] w-[56px] align-bottom">
            <Column className="pr-[8px]">
              <Link href="#">
                <Img
                  alt="Facebook"
                  height="36"
                  src="https://react.email/static/facebook-logo.png"
                  width="36"
                />
              </Link>
            </Column>
            <Column className="pr-[8px]">
              <Link href="#">
                <Img
                  alt="X"
                  height="36"
                  src="https://react.email/static/x-logo.png"
                  width="36"
                />
              </Link>
            </Column>
            <Column>
              <Link href="#">
                <Img
                  alt="Instagram"
                  height="36"
                  src="https://react.email/static/instagram-logo.png"
                  width="36"
                />
              </Link>
            </Column>
          </Row> */}
          <Row>
            <Text className="my-[8px] underline text-[12px] font-semibold leading-[24px] ">
              <Link
                className="text-gray-500"
                href={`${process.env.NEXT_PUBLIC_BASE_URL}/privacy-policy`}
              >
                Privacy Policy
              </Link>
            </Text>
            <Text className="mb-[0px] underline mt-[4px] text-[12px] font-semibold leading-[24px] text-gray-500">
              <Link
                className="text-gray-500"
                href={`${process.env.NEXT_PUBLIC_BASE_URL}/terms-of-service`}
              >
                Terms of Service
              </Link>
            </Text>
            <Text className="mb-[0px] underline mt-[4px] text-[12px] font-semibold leading-[24px] text-gray-500">
              <Link
                className="text-gray-500"
                href={`${process.env.NEXT_PUBLIC_BASE_URL}/cookie-policy`}
              >
                Cookie Policy
              </Link>
            </Text>
          </Row>
        </Column>
      </Row>
    </Section>
  );
}
