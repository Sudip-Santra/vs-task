import { useState } from "react";
import { nodeConfig } from "@/config/nodeConfigs";
import { Button } from "./ui/button";
import SubmitButton from "./Submit";
import ThemeToggle from "./ThemeToggle";
import { Search } from "lucide-react";

const Topbar = () => {
  const [searchTerm, setSearchTerm] = useState("");

  // Filter node configs based on search term
  const filteredNodeConfig = nodeConfig.filter((cfg) =>
    cfg.label.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="bg-neutral-50 dark:bg-neutral-900 w-full h-36 border shadow rounded-b-lg flex flex-col justify-center p-3">
      <div className="flex flex-col gap-1.5">
        {/* Search field and Node buttons */}
        {/* Search field */}
        <div className="flex justify-between items-center">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-orange-400" />
            <input
              type="text"
              placeholder="Search nodes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-2 h-8 w-44 md:w-80 text-sm border dark:bg-neutral-800 dark:text-orange-50 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          {/* Theme toggle and Submit button */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <SubmitButton />
          </div>
        </div>
        <div className="flex flex-col items- gap-2 overflow-scroll hide-scrollbar">
          {/* Node buttons */}
          <div className="flex gap-3">
            {filteredNodeConfig.length === 0 ? (
              <div className="h-20 w-22 flex flex-col gap-0.5">No node</div>
            ) : (
              filteredNodeConfig.map((cfg) => (
                <Button
                  key={cfg.type}
                  variant="outline"
                  className="h-20 w-22 flex flex-col gap-2 hover:border-indigo-600 hover:bg-indigo-50 dark:hover:border-orange-500 dark:hover:bg-orange-500/10"
                  draggable
                  onDragStart={(event) =>
                    event.dataTransfer.setData(
                      "application/reactflow",
                      cfg.type,
                    )
                  }
                >
                  <cfg.icon className="w-5 h-5 text-indigo-600 dark:text-orange-400" />
                  <span>{cfg.label}</span>
                </Button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topbar;
