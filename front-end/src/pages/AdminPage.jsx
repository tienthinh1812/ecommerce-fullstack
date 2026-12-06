import { useState } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import Banner from "../components/common/Banner";
import AdminOverview from "../components/admin/adminOverview";
import UsersPanel from "../components/admin/UsersPanel";
import UserModal from "../components/admin/UserModal";
import CreateManagerModal from "../components/admin/createManagerModal";

const tabs = ["overview", "users"];
const headerClass = "[&.p-highlight_a]:border-black [&.p-highlight_a]:font-semibold [&.p-highlight_a]:text-black";
const headerLink = "block pb-3 -mb-px border-b-2 border-transparent text-gray-500 hover:text-black no-underline cursor-pointer focus-visible:outline-2 focus-visible:outline-red-500";

const AdminPage = ({ initial = "overview" }) => {
    const [active, setActive] = useState(Math.max(0, tabs.indexOf(initial)));
    const [modal, setModal] = useState(null);
    const [version, setVersion] = useState(0);
    const tabPt = { headerAction: { className: headerLink } };
    const reload = () => setVersion((value) => value + 1);

    return (
        <>
            <Banner title="Quản trị" />
            <div className="container py-10">
                <TabView activeIndex={active} onTabChange={(event) => setActive(event.index)}
                    renderActiveOnly={false}
                    panelContainerClassName="pt-8 [&>.p-hidden]:hidden"
                    pt={{
                        nav: { className: "flex flex-wrap gap-x-8 gap-y-2 m-0 p-0 list-none border-b border-gray-300" },
                        inkbar: { className: "hidden" }
                    }}>
                    <TabPanel header="Tổng quan" headerClassName={headerClass} pt={tabPt}>
                        <AdminOverview goTo={(name) => setActive(tabs.indexOf(name))}
                            onCreate={() => setModal({ type: "create" })} />
                    </TabPanel>
                    <TabPanel header="Người dùng" headerClassName={headerClass} pt={tabPt}>
                        <UsersPanel key={version}
                            onOpen={(id) => setModal({ type: "user", id })}
                            onCreate={() => setModal({ type: "create" })} />
                    </TabPanel>
                </TabView>
            </div>

            {modal?.type === "user" && (
                <UserModal key={modal.id} id={modal.id} onClose={() => setModal(null)} onChanged={reload} />
            )}
            {modal?.type === "create" && (
                <CreateManagerModal onClose={() => setModal(null)}
                    onCreated={(created) => { reload(); setModal({ type: "user", id: created.id }); }} />
            )}
        </>
    );
};

export default AdminPage;
