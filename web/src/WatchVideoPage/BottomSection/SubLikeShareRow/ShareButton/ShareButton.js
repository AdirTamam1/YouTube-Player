function ShareButton() {
  const pressed = () => {
    const ShareBtn = document.getElementById('ShareBtn');

    //no implementation
  }

  return(
    <div>
      <button id="ShareBtn"
        type="button" 
        class="btn btn-secondary rounded-pill" 
        data-toggle="button"
        aria-pressed="false"
        onClick={pressed}>
        <i class='bi bi-share-fill'> Share</i>
      </button>
    </div>
  );
}

export default ShareButton;
