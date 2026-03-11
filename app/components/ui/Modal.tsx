// src/components/ui/modal.tsx
"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "../../lib/utils";
import { Button } from "../../components/ui/Button";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Create a context for modal state
interface ModalContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const ModalContext = React.createContext<ModalContextType | undefined>(undefined);

const useModal = () => {
  const context = React.useContext(ModalContext);
  if (!context) {
    throw new Error("Modal components must be used within a Modal provider");
  }
  return context;
};

// Main Modal Root
interface ModalProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
}

export function Modal({ children, open, onOpenChange, defaultOpen }: ModalProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen || false);

  const contextValue = {
    open: open !== undefined ? open : internalOpen,
    setOpen: (value: boolean) => {
      if (onOpenChange) {
        onOpenChange(value);
      } else {
        setInternalOpen(value);
      }
    },
  };

  return (
    <ModalContext.Provider value={contextValue}>
      <DialogPrimitive.Root
        open={contextValue.open}
        onOpenChange={contextValue.setOpen}
      >
        {children}
      </DialogPrimitive.Root>
    </ModalContext.Provider>
  );
}

// Modal Trigger
export interface ModalTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
  className?: string;
}

export const ModalTrigger = React.forwardRef<
  HTMLButtonElement,
  ModalTriggerProps
>(({ children, asChild = false, className, ...props }, ref) => {
  return (
    <DialogPrimitive.Trigger asChild={asChild} ref={ref} {...props}>
      {asChild ? children : (
        <Button className={className}>
          {children}
        </Button>
      )}
    </DialogPrimitive.Trigger>
  );
});
ModalTrigger.displayName = "ModalTrigger";

// Modal Portal
export const ModalPortal = DialogPrimitive.Portal;

// Modal Overlay
export interface ModalOverlayProps {
  className?: string;
  blur?: boolean;
}

export const ModalOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  ModalOverlayProps
>(({ className, blur = true, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    asChild
    {...props}
  >
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "fixed inset-0 z-50 bg-black/50",
        blur && "backdrop-blur-sm",
        className
      )}
    />
  </DialogPrimitive.Overlay>
));
ModalOverlay.displayName = "ModalOverlay";

// Modal Content
export interface ModalContentProps {
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  position?: "center" | "top" | "bottom" | "left" | "right";
  showCloseButton?: boolean;
  closeButtonClassName?: string;
  onCloseAutoFocus?: (event: Event) => void;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: Event) => void;
  onInteractOutside?: (event: Event) => void;
}

const sizeClasses = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-[95vw] h-[95vh]",
};

const positionClasses = {
  center: "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
  top: "top-4 left-1/2 -translate-x-1/2",
  bottom: "bottom-4 left-1/2 -translate-x-1/2",
  left: "top-1/2 left-4 -translate-y-1/2",
  right: "top-1/2 right-4 -translate-y-1/2",
};

export const ModalContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  ModalContentProps
>(({
  children,
  className,
  size = "md",
  position = "center",
  showCloseButton = true,
  closeButtonClassName,
  onCloseAutoFocus,
  onEscapeKeyDown,
  onPointerDownOutside,
  onInteractOutside,
  ...props
}, ref) => {
  const { setOpen } = useModal();

  return (
    <DialogPrimitive.Portal>
      <ModalOverlay />
      <DialogPrimitive.Content
        ref={ref}
        onCloseAutoFocus={onCloseAutoFocus}
        onEscapeKeyDown={(e) => {
          onEscapeKeyDown?.(e);
          if (!e.defaultPrevented) {
            setOpen(false);
          }
        }}
        onPointerDownOutside={(e) => {
          onPointerDownOutside?.(e);
          if (!e.defaultPrevented) {
            setOpen(false);
          }
        }}
        onInteractOutside={onInteractOutside}
        asChild
        {...props}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: position === "center" ? 0 : 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: position === "center" ? 0 : 20 }}
          transition={{
            type: "spring",
            damping: 25,
            stiffness: 300,
          }}
          className={cn(
            "fixed z-50 w-full p-6 bg-white dark:bg-gray-900 shadow-xl",
            "border border-gray-200 dark:border-gray-800",
            sizeClasses[size],
            positionClasses[position],
            "rounded-lg",
            className
          )}
        >
          {children}
          
          {showCloseButton && (
            <DialogPrimitive.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none",
                  closeButtonClassName
                )}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </Button>
            </DialogPrimitive.Close>
          )}
        </motion.div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});
ModalContent.displayName = "ModalContent";

// Modal Header
export interface ModalHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export const ModalHeader = ({ children, className }: ModalHeaderProps) => (
  <div className={cn("mb-4 space-y-1.5", className)}>
    {children}
  </div>
);
ModalHeader.displayName = "ModalHeader";

// Modal Title
export interface ModalTitleProps {
  children: React.ReactNode;
  className?: string;
  asChild?: boolean;
}

export const ModalTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  ModalTitleProps
>(({ children, className, asChild = false, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    asChild={asChild}
    className={cn(
      "text-lg font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  >
    {asChild ? children : <h2>{children}</h2>}
  </DialogPrimitive.Title>
));
ModalTitle.displayName = "ModalTitle";

// Modal Description
export interface ModalDescriptionProps {
  children: React.ReactNode;
  className?: string;
  asChild?: boolean;
}

export const ModalDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  ModalDescriptionProps
>(({ children, className, asChild = false, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    asChild={asChild}
    className={cn(
      "text-sm text-muted-foreground",
      className
    )}
    {...props}
  >
    {asChild ? children : <p>{children}</p>}
  </DialogPrimitive.Description>
));
ModalDescription.displayName = "ModalDescription";

// Modal Body
export interface ModalBodyProps {
  children: React.ReactNode;
  className?: string;
  scrollable?: boolean;
}

export const ModalBody = ({ children, className, scrollable = true }: ModalBodyProps) => (
  <div
    className={cn(
      "py-4",
      scrollable && "max-h-[calc(85vh-8rem)] overflow-y-auto",
      className
    )}
  >
    {children}
  </div>
);
ModalBody.displayName = "ModalBody";

// Modal Footer
export interface ModalFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const ModalFooter = ({ children, className }: ModalFooterProps) => (
  <div
    className={cn(
      "flex items-center justify-end space-x-2 pt-4",
      className
    )}
  >
    {children}
  </div>
);
ModalFooter.displayName = "ModalFooter";

// Modal Close Button
export interface ModalCloseProps {
  children?: React.ReactNode;
  className?: string;
  asChild?: boolean;
}

export const ModalClose = React.forwardRef<
  HTMLButtonElement,
  ModalCloseProps
>(({ children, className, asChild = false, ...props }, ref) => (
  <DialogPrimitive.Close asChild={asChild} ref={ref} {...props}>
    {asChild ? children : (
      <Button variant="outline" className={className}>
        {children || "Close"}
      </Button>
    )}
  </DialogPrimitive.Close>
));
ModalClose.displayName = "ModalClose";

// Confirmation Modal (Common use case)
export interface ConfirmationModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  variant?: "default" | "destructive" | "warning";
  size?: "sm" | "md" | "lg";
  icon?: React.ReactNode;
  isLoading?: boolean;
}

const variantClasses = {
  default: {
    confirmButton: "bg-primary hover:bg-primary/90",
    icon: "text-primary",
  },
  destructive: {
    confirmButton: "bg-destructive hover:bg-destructive/90",
    icon: "text-destructive",
  },
  warning: {
    confirmButton: "bg-yellow-500 hover:bg-yellow-600",
    icon: "text-yellow-500",
  },
};

export function ConfirmationModal({
  open,
  onOpenChange,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  variant = "default",
  size = "md",
  icon,
  isLoading = false,
}: ConfirmationModalProps) {
  const classes = variantClasses[variant];

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size={size} className="text-center">
        {icon && (
          <div className={cn("mb-4 flex justify-center", classes.icon)}>
            {icon}
          </div>
        )}
        <ModalHeader>
          <ModalTitle>{title}</ModalTitle>
          {description && (
            <ModalDescription>{description}</ModalDescription>
          )}
        </ModalHeader>
        <ModalFooter className="justify-center space-x-3">
          <ModalClose asChild>
            <Button
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              {cancelText}
            </Button>
          </ModalClose>
          <Button
            className={classes.confirmButton}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Loading...
              </>
            ) : (
              confirmText
            )}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

// Example usage component
export function ModalExample() {
  const [open, setOpen] = React.useState(false);

  return (
    <Modal open={open} onOpenChange={setOpen}>
      <ModalTrigger>Open Modal</ModalTrigger>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Modal Title</ModalTitle>
          <ModalDescription>
            This is a description of the modal content.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            This is where your modal content goes. You can put any React
            components here, including forms, text, images, etc.
          </p>
        </ModalBody>
        <ModalFooter>
          <ModalClose />
          <Button onClick={() => console.log("Confirmed")}>
            Confirm
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}