import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  BarChart3,
  GitBranch,
  X,
  Package,
} from "lucide-react";

const PipelineResultsDialog = ({ isOpen, onClose, results }) => {
  if (!results) return null;

  const { num_nodes, num_edges, is_dag } = results;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
            <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Pipeline Analysis Results
          </DialogTitle>
          <DialogDescription className="text-gray-500 dark:text-gray-400">
            Analysis of your pipeline structure and validation
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Statistics Section */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                <Package className="w-4 h-4" />
                <span className="text-sm font-medium">Nodes</span>
              </div>
              <div className="text-2xl font-bold text-blue-900 dark:text-blue-100 mt-1">
                {num_nodes}
              </div>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 border border-purple-200 dark:border-purple-800">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                <GitBranch className="w-4 h-4" />
                <span className="text-sm font-medium">Edges</span>
              </div>
              <div className="text-2xl font-bold text-purple-900 dark:text-purple-100 mt-1">
                {num_edges}
              </div>
            </div>
          </div>

          {/* DAG Validation Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-sm text-gray-900 dark:text-gray-100">
                Graph Structure Validation
              </h3>
              <Badge
                className={`text-xs ${
                  is_dag
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {is_dag ? "Valid DAG" : "Invalid"}
              </Badge>
            </div>

            {is_dag ? (
              <Alert className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20">
                <AlertDescription className="text-green-800 dark:text-green-200">
                  <div className="space-y-1">
                    <div className="font-medium">
                      Valid Directed Acyclic Graph (DAG)
                    </div>
                    <div className="text-sm opacity-90">
                      Your pipeline has no cycles and is ready for execution.
                      Data will flow correctly through all nodes without
                      infinite loops.
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            ) : (
              <Alert className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
                <AlertDescription className="text-red-800 dark:text-red-200">
                  <div className="space-y-2">
                    <div className="font-medium">
                      Contains Cycles (Not a DAG)
                    </div>
                    <div className="text-sm space-y-1 opacity-90">
                      <div>
                        Your pipeline contains circular dependencies that could
                        cause:
                      </div>
                      <ul className="list-disc list-inside text-sm space-y-0.5 ml-2">
                        <li>Infinite loops during execution</li>
                        <li>Stack overflow errors</li>
                        <li>Unpredictable processing behavior</li>
                        <li>Resource exhaustion</li>
                      </ul>
                    </div>
                    <div className="text-sm font-medium mt-2">
                      <span className="text-red-700 dark:text-red-300">
                        Fix Required:
                      </span>{" "}
                      Remove circular connections between nodes
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Summary Section */}
          <div className="bg-gray-50 dark:bg-neutral-800/50 rounded-lg p-3 border border-gray-200 dark:border-neutral-700">
            <h4 className="font-medium text-sm mb-2 text-gray-900 dark:text-white">
              Summary
            </h4>
            <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
              <div>
                Pipeline contains{" "}
                <strong className="text-gray-900 dark:text-white">
                  {num_nodes}
                </strong>{" "}
                nodes connected by{" "}
                <strong className="text-gray-900 dark:text-white">
                  {num_edges}
                </strong>{" "}
                edges
              </div>
              <div
                className={`font-medium ${
                  is_dag
                    ? "text-green-700 dark:text-green-400"
                    : "text-red-700 dark:text-red-400"
                }`}
              >
                Status:{" "}
                {is_dag
                  ? "Ready for deployment"
                  : "Requires fixes before deployment"}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end pt-2">
            <Button
              onClick={onClose}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PipelineResultsDialog;
