const calculateMediaImage = (container: HTMLElement, image: HTMLImageElement, padding: number) => {
    const containerRect = container.getBoundingClientRect();
    const { naturalWidth, naturalHeight } = image;

    const { width, height } = calculateDimensions(
        containerRect.width - padding * 2,
        containerRect.height - padding * 2,
        naturalWidth, naturalHeight
    )
 
    var left = containerRect.x + (containerRect.width / 2 - width / 2);
    var top = containerRect.y + (containerRect.height / 2 - height / 2);

    return { 
        width: width + "px", 
        height: height + "px", 
        left: left + "px", 
        top: top + "px" 
    }
}

const calculateDimensions = (    
    availableWidth: number,
    availableHeight: number,
    mediaWidth: number,
    mediaHeight: number,
) => {
    const aspectRatio = mediaHeight / mediaWidth;
    const calculatedWidth = Math.min(mediaWidth, availableWidth);
    const calculatedHeight = Math.round(calculatedWidth * aspectRatio);
  
    if (calculatedHeight > availableHeight) {
        return {
            width: Math.round(availableHeight / aspectRatio),
            height: availableHeight,
        };
    }
  
    return {
        width: calculatedWidth,
        height: Math.round(calculatedWidth * aspectRatio),
    };
}
  

export default calculateMediaImage;