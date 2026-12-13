import { useState } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import Banner from "../../components/common/Banner";
import OverviewPanel from "../../components/management/OverviewPanel";
import ProductsPanel from "../../components/management/ProductsPanel";
import CategoriesPanel from "../../components/management/CategoriesPanel";
import OrdersPanel from "../../components/management/OrdersPanel";
import ReviewsPanel from "../../components/management/ReviewsPanel";
import useAccountRequest from "../../hooks/useAccountRequest";

const tabs = ["overview", "products", "categories", "orders", "reviews"];

const headerClass = "[&.p-highlight_a]:border-black [&.p-highlight_a]:font-semibold [&.p-highlight_a]:text-black";
const headerLink = "block pb-3 -mb-px border-b-2 border-transparent text-gray-500 hover:text-black no-underline cursor-pointer focus-visible:outline-2 focus-visible:outline-red-500";

const ManagerPage = ({ initial = "overview" }) => {
    const { data, loading, error, retry } = useAccountRequest("catalog");
    const [catalog, setCatalog] = useState(null);
    const [active, setActive] = useState(Math.max(0, tabs.indexOf(initial)));

    if (data && data !== catalog) setCatalog(data);

    const shared = { catalog, loading, error, retry };
    const tabPt = { headerAction: { className: headerLink } };

    return (
        <>
            <Banner title="Quản lý" />
            <div className="container py-10">
                <TabView activeIndex={active} onTabChange={(event) => setActive(event.index)}
                    renderActiveOnly={false}
                    panelContainerClassName="pt-8 [&>.p-hidden]:hidden"
                    pt={{
                        nav: { className: "flex flex-wrap gap-x-8 gap-y-2 m-0 p-0 list-none border-b border-gray-300" },
                        inkbar: { className: "hidden" }
                    }}>
                    <TabPanel header="Tổng quan" headerClassName={headerClass} pt={tabPt}>
                        <OverviewPanel {...shared} goTo={(name) => setActive(tabs.indexOf(name))} />
                    </TabPanel>
                    <TabPanel header={`Sản phẩm${catalog ? ` (${catalog.products.length})` : ""}`}
                        headerClassName={headerClass} pt={tabPt}>
                        <ProductsPanel {...shared} />
                    </TabPanel>
                    <TabPanel header={`Danh mục${catalog ? ` (${catalog.categories.length})` : ""}`}
                        headerClassName={headerClass} pt={tabPt}>
                        <CategoriesPanel {...shared} />
                    </TabPanel>
                    <TabPanel header="Đơn hàng" headerClassName={headerClass} pt={tabPt}>
                        <OrdersPanel />
                    </TabPanel>
                    <TabPanel header="Đánh giá" headerClassName={headerClass} pt={tabPt}>
                        <ReviewsPanel />
                    </TabPanel>
                </TabView>
            </div>
        </>
    );
};

export default ManagerPage;
